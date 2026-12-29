import { Request, Response, NextFunction } from "express";
import authorService from "../services/author.service";

export class AuthorController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const authors = await authorService.getAllAuthors(search);
      res.status(200).json({
        success: true,
        data: authors,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const author = await authorService.getAuthorById(id);
      res.status(200).json({
        success: true,
        data: author,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const author = await authorService.createAuthor(req.body);
      res.status(201).json({
        success: true,
        message: "Author created successfully.",
        data: author,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const author = await authorService.updateAuthor(id, req.body);
      res.status(200).json({
        success: true,
        message: "Author updated successfully.",
        data: author,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await authorService.deleteAuthor(id);
      res.status(200).json({
        success: true,
        message: "Author deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthorController();
