import { Request, Response, NextFunction } from "express";
import prisma from "../config/database";
import { BorrowStatus } from "@prisma/client";

export class DashboardController {
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const [
        totalBooks,
        totalCopiesResult,
        totalUsers,
        pendingLoans,
        borrowingLoans,
        overdueLoans,
        unpaidFinesResult,
        recentLoans,
        popularBooks,
      ] = await Promise.all([
        prisma.book.count(),
        prisma.book.aggregate({
          _sum: {
            totalCopies: true,
            availableCopies: true,
          },
        }),
        prisma.user.count(),
        prisma.borrowRecord.count({ where: { status: BorrowStatus.PENDING } }),
        prisma.borrowRecord.count({ where: { status: BorrowStatus.BORROWING } }),
        prisma.borrowRecord.count({ where: { status: BorrowStatus.OVERDUE } }),
        prisma.fine.aggregate({
          _sum: { amount: true },
          _count: { id: true },
          where: { status: "UNPAID" },
        }),
        prisma.borrowRecord.findMany({
          take: 5,
          orderBy: { requestDate: "desc" },
          include: {
            user: { select: { fullName: true, email: true } },
            details: {
              include: { book: { select: { title: true } } },
            },
          },
        }),
        prisma.borrowDetail.groupBy({
          by: ["bookId"],
          _sum: { quantity: true },
          orderBy: { _sum: { quantity: "desc" } },
          take: 5,
        }),
      ]);

      // Enrich popular books with book details
      const popularBookDetails = await Promise.all(
        popularBooks.map(async (pb) => {
          const book = await prisma.book.findUnique({
            where: { id: pb.bookId },
            select: { id: true, title: true, coverImage: true },
          });
          return {
            ...book,
            borrowedCount: pb._sum.quantity || 0,
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          books: {
            totalTitles: totalBooks,
            totalCopies: totalCopiesResult._sum.totalCopies || 0,
            availableCopies: totalCopiesResult._sum.availableCopies || 0,
          },
          users: {
            total: totalUsers,
          },
          loans: {
            pending: pendingLoans,
            borrowing: borrowingLoans,
            overdue: overdueLoans,
          },
          fines: {
            unpaidCount: unpaidFinesResult._count.id || 0,
            unpaidAmount: unpaidFinesResult._sum.amount || 0,
          },
          popularBooks: popularBookDetails,
          recentLoans,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new DashboardController();
