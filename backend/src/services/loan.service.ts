import loanRepository from "../repositories/loan.repository";
import bookRepository from "../repositories/book.repository";
import userRepository from "../repositories/user.repository";
import prisma from "../config/database";
import { BorrowStatus, Role, UserStatus } from "@prisma/client";
import { CreateLoanDto, ReturnLoanDto, SafeUser } from "../types";

export class LoanService {
  async createLoan(currentUserId: string, dto: CreateLoanDto, userRole: Role) {
    // If admin specifies userId, use it; otherwise use logged-in user
    const targetUserId =
      userRole === Role.ADMIN && dto.userId ? dto.userId : currentUserId;

    const user = await userRepository.findById(targetUserId);
    if (!user) {
      const error: any = new Error("Borrower user not found.");
      error.statusCode = 404;
      throw error;
    }

    if (user.status === UserStatus.LOCKED) {
      const error: any = new Error("User account is locked and cannot borrow books.");
      error.statusCode = 403;
      throw error;
    }

    // Check if user has unpaid fines
    const unpaidFinesCount = await prisma.fine.count({
      where: {
        userId: targetUserId,
        status: "UNPAID",
      },
    });

    if (unpaidFinesCount > 0) {
      const error: any = new Error(
        "User has unpaid fines. Please pay outstanding fines before borrowing new books."
      );
      error.statusCode = 400;
      throw error;
    }

    // Validate books and availability
    for (const item of dto.items) {
      const book = await bookRepository.findById(item.bookId);
      if (!book) {
        const error: any = new Error(`Book not found: ${item.bookId}`);
        error.statusCode = 404;
        throw error;
      }

      const qty = item.quantity || 1;
      if (book.availableCopies < qty) {
        const error: any = new Error(
          `Insufficient available copies for "${book.title}". Available: ${book.availableCopies}, requested: ${qty}.`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    const loan = await loanRepository.create({
      userId: targetUserId,
      dueDate: new Date(dto.dueDate),
      note: dto.note,
      items: dto.items.map((i) => ({ bookId: i.bookId, quantity: i.quantity || 1 })),
    });

    return loan;
  }

  async getAllLoans(params: {
    userId?: string;
    status?: BorrowStatus;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));

    const { loans, total } = await loanRepository.findAndCount({
      ...params,
      page,
      limit,
    });

    return {
      data: loans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getLoanById(id: string, currentUser: SafeUser) {
    const loan = await loanRepository.findById(id);
    if (!loan) {
      const error: any = new Error("Loan record not found.");
      error.statusCode = 404;
      throw error;
    }

    if (currentUser.role !== Role.ADMIN && loan.userId !== currentUser.id) {
      const error: any = new Error("You do not have permission to view this loan.");
      error.statusCode = 403;
      throw error;
    }

    return loan;
  }

  async updateLoanStatus(
    loanId: string,
    newStatus: BorrowStatus,
    adminId: string
  ) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) {
      const error: any = new Error("Loan record not found.");
      error.statusCode = 404;
      throw error;
    }

    const currentStatus = loan.status;

    // Transitioning from PENDING/APPROVED to BORROWING: reduce available copies
    if (
      (currentStatus === BorrowStatus.PENDING || currentStatus === BorrowStatus.APPROVED) &&
      newStatus === BorrowStatus.BORROWING
    ) {
      for (const detail of loan.details) {
        const book = await bookRepository.findById(detail.bookId);
        if (!book || book.availableCopies < detail.quantity) {
          const error: any = new Error(
            `Cannot dispatch loan: Insufficient copies for "${book?.title}".`
          );
          error.statusCode = 400;
          throw error;
        }
        await bookRepository.adjustAvailableCopies(detail.bookId, -detail.quantity);
      }
    }

    return await loanRepository.updateStatus(loanId, newStatus, adminId);
  }

  async returnBooks(loanId: string, dto: ReturnLoanDto) {
    const loan = await loanRepository.findById(loanId);
    if (!loan) {
      const error: any = new Error("Loan record not found.");
      error.statusCode = 404;
      throw error;
    }

    if (
      loan.status !== BorrowStatus.BORROWING &&
      loan.status !== BorrowStatus.OVERDUE
    ) {
      const error: any = new Error(
        `Cannot return books for a loan with status "${loan.status}". Only active loans can be returned.`
      );
      error.statusCode = 400;
      throw error;
    }

    return await loanRepository.returnBooks(loanId, dto, loan.userId);
  }

  async getFines(params: {
    userId?: string;
    status?: "UNPAID" | "PAID";
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));

    const { fines, total } = await loanRepository.findFines({
      ...params,
      page,
      limit,
    });

    return {
      data: fines,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async payFine(fineId: string) {
    const fine = await prisma.fine.findUnique({
      where: { id: fineId },
    });

    if (!fine) {
      const error: any = new Error("Fine record not found.");
      error.statusCode = 404;
      throw error;
    }

    if (fine.status === "PAID") {
      const error: any = new Error("This fine has already been paid.");
      error.statusCode = 400;
      throw error;
    }

    return await loanRepository.payFine(fineId);
  }
}

export default new LoanService();
