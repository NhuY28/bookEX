import { Request, Response, NextFunction } from "express";
import publisherService from "../services/publisher.service";

export class PublisherController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const search = req.query.search as string | undefined;
      const publishers = await publisherService.getAllPublishers(search);
      res.status(200).json({
        success: true,
        data: publishers,
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const publisher = await publisherService.getPublisherById(id);
      res.status(200).json({
        success: true,
        data: publisher,
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const publisher = await publisherService.createPublisher(req.body);
      res.status(201).json({
        success: true,
        message: "Publisher created successfully.",
        data: publisher,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const publisher = await publisherService.updatePublisher(id, req.body);
      res.status(200).json({
        success: true,
        message: "Publisher updated successfully.",
        data: publisher,
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await publisherService.deletePublisher(id);
      res.status(200).json({
        success: true,
        message: "Publisher deleted successfully.",
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PublisherController();
