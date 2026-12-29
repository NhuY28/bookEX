import userRepository from "../repositories/user.repository";
import prisma from "../config/database";
import { Role, UserStatus } from "@prisma/client";
import { SafeUser } from "../types";

export class UserService {
  async getAllUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
    status?: UserStatus;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));

    const { users, total } = await userRepository.findAndCount({
      ...params,
      page,
      limit,
    });

    return {
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getUserDetail(id: string) {
    const user = await userRepository.findById(id);
    if (!user) {
      const error: any = new Error("User not found.");
      error.statusCode = 404;
      throw error;
    }

    const [activeLoansCount, unpaidFines] = await Promise.all([
      prisma.borrowRecord.count({
        where: {
          userId: id,
          status: { in: ["BORROWING", "OVERDUE"] },
        },
      }),
      prisma.fine.findMany({
        where: {
          userId: id,
          status: "UNPAID",
        },
      }),
    ]);

    const totalUnpaidFineAmount = unpaidFines.reduce(
      (sum, fine) => sum + Number(fine.amount),
      0
    );

    return {
      ...user,
      stats: {
        activeLoansCount,
        unpaidFinesCount: unpaidFines.length,
        totalUnpaidFineAmount,
      },
    };
  }

  async updateUser(id: string, data: { fullName?: string; phone?: string | null; address?: string | null }) {
    await this.getUserDetail(id);
    return await userRepository.update(id, data);
  }

  async updateUserStatus(id: string, status: UserStatus, currentAdminId: string) {
    if (id === currentAdminId && status === UserStatus.LOCKED) {
      const error: any = new Error("Administrators cannot lock their own account.");
      error.statusCode = 400;
      throw error;
    }

    await this.getUserDetail(id);
    return await userRepository.update(id, { status });
  }

  async updateUserRole(id: string, role: Role, currentAdminId: string) {
    if (id === currentAdminId && role !== Role.ADMIN) {
      const error: any = new Error("Administrators cannot remove their own admin privileges.");
      error.statusCode = 400;
      throw error;
    }

    await this.getUserDetail(id);
    return await userRepository.update(id, { role });
  }
}

export default new UserService();
