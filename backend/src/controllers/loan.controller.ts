import { Request, Response, NextFunction } from "express";
import loanService from "../services/loan.service";
import { BorrowStatus, Role } from "@prisma/client";

export class LoanController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const loan = await loanService.createLoan(
        req.user!.id,
        req.body,
        req.user!.role
      );
      res.status(201).json({
        success: true,
        message: "Loan request created successfully.",
        data: loan,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, userId, search, page, limit } = req.query;
      const result = await loanService.getAllLoans({
        status: status as BorrowStatus | undefined,
        userId: userId as string | undefined,
        search: search as string | undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyLoans(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, page, limit } = req.query;
      const result = await loanService.getAllLoans({
        userId: req.user!.id,
        status: status as BorrowStatus | undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const loan = await loanService.getLoanById(id, req.user!);
      res.status(200).json({
        success: true,
        data: loan,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { status } = req.body;
      const updatedLoan = await loanService.updateLoanStatus(
        id,
        status as BorrowStatus,
        req.user!.id
      );
      res.status(200).json({
        success: true,
        message: `Loan status updated to ${status}.`,
        data: updatedLoan,
      });
    } catch (error) {
      next(error);
    }
  }

  async returnBooks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const result = await loanService.returnBooks(id, req.body);
      res.status(200).json({
        success: true,
        message: "Books returned and processed successfully.",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getFines(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, userId, page, limit } = req.query;
      const isUserAdmin = req.user!.role === Role.ADMIN;

      const targetUserId = isUserAdmin
        ? (userId as string | undefined)
        : req.user!.id;

      const result = await loanService.getFines({
        userId: targetUserId,
        status: status as "UNPAID" | "PAID" | undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async payFine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const fine = await loanService.payFine(id);
      res.status(200).json({
        success: true,
        message: "Fine marked as paid successfully.",
        data: fine,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new LoanController();
