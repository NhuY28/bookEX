import prisma from "../config/database";
import { BorrowRecord, BorrowStatus, Fine, Prisma } from "@prisma/client";
import { CreateLoanDto, ReturnLoanDto } from "../types";

export class LoanRepository {
  async findAndCount(params: {
    userId?: string;
    status?: BorrowStatus;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ loans: any[]; total: number }> {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.BorrowRecordWhereInput = {};

    if (params.userId) {
      where.userId = params.userId;
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { user: { fullName: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
        { details: { some: { book: { title: { contains: q, mode: "insensitive" } } } } },
      ];
    }

    const [loans, total] = await Promise.all([
      prisma.borrowRecord.findMany({
        where,
        skip,
        take: limit,
        orderBy: { requestDate: "desc" },
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
            },
          },
          approver: {
            select: {
              id: true,
              fullName: true,
            },
          },
          details: {
            include: {
              book: {
                select: {
                  id: true,
                  title: true,
                  isbn: true,
                  coverImage: true,
                },
              },
              fines: true,
            },
          },
        },
      }),
      prisma.borrowRecord.count({ where }),
    ]);

    return { loans, total };
  }

  async findById(id: string): Promise<any | null> {
    return await prisma.borrowRecord.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            address: true,
          },
        },
        approver: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        details: {
          include: {
            book: {
              select: {
                id: true,
                title: true,
                isbn: true,
                coverImage: true,
                shelfLocation: true,
                availableCopies: true,
              },
            },
            fines: true,
          },
        },
      },
    });
  }

  async create(data: {
    userId: string;
    dueDate: Date;
    note?: string | null;
    items: { bookId: string; quantity: number }[];
  }): Promise<any> {
    return await prisma.borrowRecord.create({
      data: {
        userId: data.userId,
        dueDate: data.dueDate,
        note: data.note?.trim() || null,
        status: BorrowStatus.PENDING,
        details: {
          create: data.items.map((item) => ({
            bookId: item.bookId,
            quantity: item.quantity || 1,
          })),
        },
      },
      include: {
        details: {
          include: {
            book: true,
          },
        },
      },
    });
  }

  async updateStatus(
    id: string,
    status: BorrowStatus,
    approvedBy?: string
  ): Promise<BorrowRecord> {
    const updateData: Prisma.BorrowRecordUpdateInput = {
      status,
    };

    if (approvedBy) {
      updateData.approver = { connect: { id: approvedBy } };
    }

    if (status === BorrowStatus.BORROWING) {
      updateData.borrowDate = new Date();
    }

    return await prisma.borrowRecord.update({
      where: { id },
      data: updateData,
    });
  }

  async returnBooks(
    borrowId: string,
    returnDto: ReturnLoanDto,
    userId: string
  ): Promise<any> {
    return await prisma.$transaction(async (tx) => {
      const now = new Date();

      for (const item of returnDto.items) {
        const detail = await tx.borrowDetail.findUnique({
          where: { id: item.borrowDetailId },
        });

        if (!detail || detail.borrowId !== borrowId) continue;

        // Cập nhật ngày trả và tình trạng sách
        await tx.borrowDetail.update({
          where: { id: item.borrowDetailId },
          data: {
            returnDate: now,
            conditionNote: item.conditionNote?.trim() || null,
          },
        });

        // Tăng lại số lượng sách có sẵn
        await tx.book.update({
          where: { id: detail.bookId },
          data: {
            availableCopies: {
              increment: detail.quantity,
            },
          },
        });

        // Tạo tiền phạt nếu có
        if (item.fineAmount && item.fineAmount > 0) {
          await tx.fine.create({
            data: {
              borrowDetailId: item.borrowDetailId,
              userId,
              amount: new Prisma.Decimal(item.fineAmount),
              reason: item.fineReason || "OVERDUE",
              status: "UNPAID",
            },
          });
        }
      }

      // Kiểm tra xem tất cả chi tiết đã trả hết chưa
      const remainingUnreturned = await tx.borrowDetail.count({
        where: {
          borrowId,
          returnDate: null,
        },
      });

      let updatedStatus: BorrowStatus = BorrowStatus.BORROWING;
      if (remainingUnreturned === 0) {
        updatedStatus = BorrowStatus.RETURNED;
      }

      return await tx.borrowRecord.update({
        where: { id: borrowId },
        data: {
          status: updatedStatus,
          note: returnDto.note ? returnDto.note.trim() : undefined,
        },
        include: {
          details: {
            include: {
              book: true,
              fines: true,
            },
          },
        },
      });
    });
  }

  async findFines(params: {
    userId?: string;
    status?: "UNPAID" | "PAID";
    page?: number;
    limit?: number;
  }): Promise<{ fines: any[]; total: number }> {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.FineWhereInput = {};
    if (params.userId) where.userId = params.userId;
    if (params.status) where.status = params.status;

    const [fines, total] = await Promise.all([
      prisma.fine.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, fullName: true, email: true },
          },
          borrowDetail: {
            include: {
              book: {
                select: { id: true, title: true, isbn: true },
              },
            },
          },
        },
      }),
      prisma.fine.count({ where }),
    ]);

    return { fines, total };
  }

  async payFine(id: string): Promise<Fine> {
    return await prisma.fine.update({
      where: { id },
      data: {
        status: "PAID",
        paidAt: new Date(),
      },
    });
  }

  async count(status?: BorrowStatus): Promise<number> {
    return await prisma.borrowRecord.count({
      where: status ? { status } : undefined,
    });
  }
}

export default new LoanRepository();
