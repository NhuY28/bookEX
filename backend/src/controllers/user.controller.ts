import { Request, Response, NextFunction } from "express";
import userService from "../services/user.service";
import { Role, UserStatus } from "@prisma/client";

export class UserController {
  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { page, limit, search, role, status } = req.query;
      const result = await userService.getAllUsers({
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
        search: search as string | undefined,
        role: role as Role | undefined,
        status: status as UserStatus | undefined,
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
      const user = await userService.getUserDetail(id);
      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const updatedUser = await userService.updateUser(id, req.body);
      res.status(200).json({
        success: true,
        message: "User updated successfully.",
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { status } = req.body;
      const updatedUser = await userService.updateUserStatus(
        id,
        status as UserStatus,
        req.user!.id
      );
      res.status(200).json({
        success: true,
        message: `User status changed to ${status}.`,
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateRole(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const { role } = req.body;
      const updatedUser = await userService.updateUserRole(
        id,
        role as Role,
        req.user!.id
      );
      res.status(200).json({
        success: true,
        message: `User role changed to ${role}.`,
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new UserController();
