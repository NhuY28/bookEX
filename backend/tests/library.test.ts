import app from "../src/app";
import prisma from "../src/config/database";
import http from "http";
import { generateToken } from "../src/utils/jwt";
import { Role, UserStatus } from "@prisma/client";

async function runLibraryTests() {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, () => resolve()));
  const address = server.address() as any;
  const baseUrl = `http://localhost:${address.port}/api`;
  console.log("Running Library API tests on:", baseUrl);

  // Setup test admin & user
  const adminId = "admin-test-" + Date.now();
  const testUserId = "user-test-" + Date.now();

  const adminToken = generateToken({
    id: adminId,
    email: `admin_${Date.now()}@example.com`,
    role: Role.ADMIN,
    status: UserStatus.ACTIVE,
  });

  const userToken = generateToken({
    id: testUserId,
    email: `member_${Date.now()}@example.com`,
    role: Role.USER,
    status: UserStatus.ACTIVE,
  });

  // Create real records in DB for foreign key relations
  const adminUser = await prisma.user.create({
    data: {
      fullName: "Admin Tester",
      email: `admin_${Date.now()}@example.com`,
      passwordHash: "dummyhash",
      role: Role.ADMIN,
    },
  });

  const memberUser = await prisma.user.create({
    data: {
      fullName: "Member Tester",
      email: `member_${Date.now()}@example.com`,
      passwordHash: "dummyhash",
      role: Role.USER,
    },
  });

  const realAdminToken = generateToken({
    id: adminUser.id,
    email: adminUser.email,
    role: adminUser.role,
    status: adminUser.status,
  });

  const realUserToken = generateToken({
    id: memberUser.id,
    email: memberUser.email,
    role: memberUser.role,
    status: memberUser.status,
  });

  let createdCategoryId: string = "";
  let createdAuthorId: string = "";
  let createdPublisherId: string = "";
  let createdBookId: string = "";
  let createdLoanId: string = "";
  let detailId: string = "";

  try {
    // 1. Category API
    console.log("\n--- 1. Testing Category CRUD ---");
    let res = await fetch(`${baseUrl}/categories`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({
        name: `Khoa học viễn tưởng ${Date.now()}`,
        description: "Thể loại sách khoa học",
      }),
    });
    let data: any = await res.json();
    console.log("Create category status:", res.status);
    if (res.status !== 201) throw new Error("Category creation failed");
    createdCategoryId = data.data.id;

    res = await fetch(`${baseUrl}/categories`);
    data = await res.json();
    console.log("List categories count:", data.data.length);

    // 2. Author API
    console.log("\n--- 2. Testing Author CRUD ---");
    res = await fetch(`${baseUrl}/authors`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({
        name: "Arthur C. Clarke",
        bio: "Tác giả tiểu thuyết khoa học nổi tiếng",
      }),
    });
    data = await res.json();
    console.log("Create author status:", res.status);
    if (res.status !== 201) throw new Error("Author creation failed");
    createdAuthorId = data.data.id;

    // 3. Publisher API
    console.log("\n--- 3. Testing Publisher CRUD ---");
    res = await fetch(`${baseUrl}/publishers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({
        name: `NXB Trẻ ${Date.now()}`,
        address: "161B Lý Chính Thắng, Quận 3, TP.HCM",
      }),
    });
    data = await res.json();
    console.log("Create publisher status:", res.status);
    if (res.status !== 201) throw new Error("Publisher creation failed");
    createdPublisherId = data.data.id;

    // 4. Book API
    console.log("\n--- 4. Testing Book CRUD & Relations ---");
    res = await fetch(`${baseUrl}/books`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({
        title: "2001: A Space Odyssey",
        isbn: `ISBN-${Date.now()}`,
        categoryId: createdCategoryId,
        publisherId: createdPublisherId,
        publishYear: 1968,
        description: "Tiểu thuyết kinh điển",
        totalCopies: 5,
        authorIds: [createdAuthorId],
      }),
    });
    data = await res.json();
    console.log("Create book status:", res.status);
    if (res.status !== 201) throw new Error("Book creation failed: " + JSON.stringify(data));
    createdBookId = data.data.id;

    // Get book by ID
    res = await fetch(`${baseUrl}/books/${createdBookId}`);
    data = await res.json();
    console.log("Get book details:", data.data?.title, "| Available:", data.data?.availableCopies);
    if (data.data?.availableCopies !== 5) throw new Error("Available copies mismatch");

    // 5. Loan Workflow
    console.log("\n--- 5. Testing Loan Workflow ---");
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    // Member requests a book loan
    res = await fetch(`${baseUrl}/loans`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realUserToken}`,
      },
      body: JSON.stringify({
        dueDate: dueDate.toISOString(),
        items: [{ bookId: createdBookId, quantity: 1 }],
        note: "Mượn nghiên cứu",
      }),
    });
    data = await res.json();
    console.log("Loan request status:", res.status);
    if (res.status !== 201) throw new Error("Loan request failed: " + JSON.stringify(data));
    createdLoanId = data.data.id;
    detailId = data.data.details[0].id;

    // Admin approves loan to BORROWING
    res = await fetch(`${baseUrl}/loans/${createdLoanId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({ status: "BORROWING" }),
    });
    data = await res.json();
    console.log("Admin approve to BORROWING status:", res.status);
    if (res.status !== 200) throw new Error("Approve loan failed");

    // Check book available copies decreased
    const bookAfterBorrow = await prisma.book.findUnique({ where: { id: createdBookId } });
    console.log("Available copies after borrow (expect 4):", bookAfterBorrow?.availableCopies);
    if (bookAfterBorrow?.availableCopies !== 4) throw new Error("Stock was not decremented correctly");

    // Return book with minor damage fine
    console.log("\n--- 6. Testing Book Return & Fine Generation ---");
    res = await fetch(`${baseUrl}/loans/${createdLoanId}/return`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${realAdminToken}`,
      },
      body: JSON.stringify({
        items: [
          {
            borrowDetailId: detailId,
            conditionNote: "Bìa sách hơi sờn",
            fineAmount: 20000,
            fineReason: "DAMAGED",
          },
        ],
        note: "Đã kiểm tra trả sách",
      }),
    });
    data = await res.json();
    console.log("Return book response status:", res.status);
    if (res.status !== 200) throw new Error("Return book failed");

    // Check book available copies restored
    const bookAfterReturn = await prisma.book.findUnique({ where: { id: createdBookId } });
    console.log("Available copies after return (expect 5):", bookAfterReturn?.availableCopies);
    if (bookAfterReturn?.availableCopies !== 5) throw new Error("Stock was not restored correctly");

    // 7. Test Fines & Payment
    console.log("\n--- 7. Testing Fine Verification & Payment ---");
    res = await fetch(`${baseUrl}/loans/fines`, {
      headers: { Authorization: `Bearer ${realAdminToken}` },
    });
    data = await res.json();
    console.log("Fines list count:", data.data.length);
    const generatedFine = data.data.find((f: any) => f.userId === memberUser.id);
    if (!generatedFine) throw new Error("Fine was not created");

    res = await fetch(`${baseUrl}/loans/fines/${generatedFine.id}/pay`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${realAdminToken}` },
    });
    console.log("Pay fine status (expect 200):", res.status);
    if (res.status !== 200) throw new Error("Pay fine failed");

    // 8. Test Dashboard Stats
    console.log("\n--- 8. Testing Dashboard Statistics ---");
    res = await fetch(`${baseUrl}/dashboard/stats`, {
      headers: { Authorization: `Bearer ${realAdminToken}` },
    });
    data = await res.json();
    console.log("Dashboard stats response status:", res.status);
    console.log("Dashboard book stats:", data.data?.books);
    console.log("Dashboard user count:", data.data?.users);
    if (res.status !== 200 || !data.data?.books) throw new Error("Dashboard stats failed");

    // 9. Cleanup
    console.log("\n--- Cleaning up test artifacts ---");
    await prisma.fine.deleteMany({ where: { userId: memberUser.id } });
    await prisma.borrowDetail.deleteMany({ where: { borrowId: createdLoanId } });
    await prisma.borrowRecord.deleteMany({ where: { id: createdLoanId } });
    await prisma.bookAuthor.deleteMany({ where: { bookId: createdBookId } });
    await prisma.book.deleteMany({ where: { id: createdBookId } });
    await prisma.author.deleteMany({ where: { id: createdAuthorId } });
    await prisma.publisher.deleteMany({ where: { id: createdPublisherId } });
    await prisma.category.deleteMany({ where: { id: createdCategoryId } });
    await prisma.user.deleteMany({ where: { id: { in: [adminUser.id, memberUser.id] } } });
    console.log("Cleanup finished cleanly.");

    console.log("\n=== ALL LIBRARY MANAGEMENT APIS TESTED & PASSED 100%! ===\n");
  } catch (error) {
    console.error("Test failed with error:", error);
    process.exit(1);
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runLibraryTests();
