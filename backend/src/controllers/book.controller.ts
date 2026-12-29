import { Request, Response, NextFunction } from "express";
import bookService from "../services/book.service";

export class BookController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit, search, categoryId, publisherId, authorId, availableOnly } =
        req.query;

      const result = await bookService.getAllBooks({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: search as string | undefined,
        categoryId: categoryId as string | undefined,
        publisherId: publisherId as string | undefined,
        authorId: authorId as string | undefined,
        availableOnly: availableOnly === "true",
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
      const book = await bookService.getBookById(id);
      res.status(200).json({
        success: true,
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const book = await bookService.createBook(req.body);
      res.status(201).json({
        success: true,
        message: "Book created successfully.",
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const book = await bookService.updateBook(id, req.body);
      res.status(200).json({
        success: true,
        message: "Book updated successfully.",
        data: book,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await bookService.deleteBook(id);
      res.status(200).json({
        success: true,
        message: "Book deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }

  async addReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const userId = req.user!.id;
      const review = await bookService.addOrUpdateReview(id, userId, req.body);
      res.status(200).json({
        success: true,
        message: "Review submitted successfully.",
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async reserveBook(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const userId = req.user!.id;
      const reservation = await bookService.reserveBook(id, userId);
      res.status(201).json({
        success: true,
        message: "Book reserved successfully.",
        data: reservation,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new BookController();
