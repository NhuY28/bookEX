import { Request, Response, NextFunction } from "express";
import uploadService from "../services/upload.service";

export class UploadController {
  async getSignature(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      res.status(200).json({
        success: true,
        data: uploadService.generateSignature(),
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UploadController();
