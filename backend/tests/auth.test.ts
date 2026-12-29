import app from "../src/app";
import prisma from "../src/config/database";
import http from "http";

async function runTests() {
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, () => resolve()));
  const address = server.address() as any;
  const port = address.port;
  const baseUrl = `http://localhost:${port}/api/auth`;
  console.log("Testing on:", baseUrl);

  const testEmail = `testuser_${Date.now()}@example.com`;
  const testPassword = "Password123!";
  const newPassword = "NewPassword456!";

  try {
    // 1. Test Register
    console.log("\n--- 1. Testing Register ---");
    let res = await fetch(`${baseUrl}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nguyen Van Test",
        email: testEmail,
        password: testPassword,
        phone: "0987654321",
        address: "Da Nang, Viet Nam",
      }),
    });
    let data: any = await res.json();
    console.log("Register response status:", res.status);
    console.log("Register response message:", data.message);
    if (res.status !== 201 || !data.data?.token) throw new Error("Register failed");
    const token = data.data.token;
    const userId = data.data.user.id;

    // 2. Test Duplicate Register
    console.log("\n--- 2. Testing Duplicate Register ---");
    res = await fetch(`${baseUrl}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Nguyen Van Test",
        email: testEmail,
        password: testPassword,
      }),
    });
    console.log("Duplicate register status (expect 409):", res.status);
    if (res.status !== 409) throw new Error("Duplicate register check failed");

    // 3. Test Login
    console.log("\n--- 3. Testing Login ---");
    res = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });
    data = await res.json();
    console.log("Login response status:", res.status);
    console.log("Login user name:", data.data?.user?.fullName);
    if (res.status !== 200 || !data.data?.token) throw new Error("Login failed");

    // 4. Test Invalid Login
    console.log("\n--- 4. Testing Invalid Password Login ---");
    res = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: "WrongPassword",
      }),
    });
    console.log("Wrong password login status (expect 401):", res.status);
    if (res.status !== 401) throw new Error("Wrong password test failed");

    // 5. Test Get Profile
    console.log("\n--- 5. Testing Get Profile (/me) ---");
    res = await fetch(`${baseUrl}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    data = await res.json();
    console.log("Get profile status:", res.status);
    console.log("User profile:", data.data?.email, "| Role:", data.data?.role);
    if (res.status !== 200 || data.data?.email !== testEmail) throw new Error("Get profile failed");

    // 6. Test Update Profile
    console.log("\n--- 6. Testing Update Profile ---");
    res = await fetch(`${baseUrl}/profile`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fullName: "Nguyen Van Test Updated",
        phone: "0912345678",
        address: "Hanoi, Viet Nam",
      }),
    });
    data = await res.json();
    console.log("Update profile status:", res.status);
    console.log("Updated fullName:", data.data?.fullName);
    if (res.status !== 200 || data.data?.fullName !== "Nguyen Van Test Updated")
      throw new Error("Update profile failed");

    // 7. Test Change Password
    console.log("\n--- 7. Testing Change Password ---");
    res = await fetch(`${baseUrl}/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        currentPassword: testPassword,
        newPassword: newPassword,
        confirmPassword: newPassword,
      }),
    });
    data = await res.json();
    console.log("Change password status:", res.status);
    if (res.status !== 200) throw new Error("Change password failed");

    // 8. Test Login with New Password
    console.log("\n--- 8. Testing Login with New Password ---");
    res = await fetch(`${baseUrl}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: newPassword,
      }),
    });
    data = await res.json();
    console.log("Login with new password status:", res.status);
    if (res.status !== 200) throw new Error("Login with new password failed");

    // 9. Test Logout
    console.log("\n--- 9. Testing Logout ---");
    res = await fetch(`${baseUrl}/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    data = await res.json();
    console.log("Logout status:", res.status);
    if (res.status !== 200) throw new Error("Logout failed");

    // 10. Check Activity Logs
    console.log("\n--- 10. Verifying Activity Logs in Database ---");
    const logs = await prisma.activityLog.findMany({
      where: { userId: userId },
      orderBy: { createdAt: "asc" },
    });
    console.log("Recorded activity logs count:", logs.length);
    logs.forEach((l) =>
      console.log(
        ` - Action: ${l.action} | Target: ${l.targetTable} | Time: ${l.createdAt.toISOString()}`
      )
    );

    // Clean up test user & logs
    console.log("\nCleaning up test user...");
    await prisma.activityLog.deleteMany({ where: { userId: userId } });
    await prisma.user.delete({ where: { id: userId } });
    console.log("Cleaned up test user successfully.");

    console.log("\n=== ALL AUTH TESTS PASSED PERFECTLY IN TYPESCRIPT! ===\n");
  } catch (err) {
    console.error("Test failed with error:", err);
    process.exit(1);
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runTests();
