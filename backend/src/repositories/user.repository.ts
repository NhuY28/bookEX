import prisma from "../config/database";
import { User, ActivityLog, Prisma } from "@prisma/client";
import { SafeUser } from "../types";

export class UserRepository {
  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findById(id: string, includePassword = false): Promise<any> {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        passwordHash: includePassword,
        phone: true,
        address: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async create(userData: {
    fullName: string;
    email: string;
    passwordHash: string;
    phone?: string | null;
    address?: string | null;
    role?: any;
    status?: any;
  }): Promise<SafeUser> {
    const { fullName, email, passwordHash, phone, address, role, status } = userData;
    return await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        phone: phone ? phone.trim() : null,
        address: address ? address.trim() : null,
        ...(role ? { role } : {}),
        ...(status ? { status } : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async update(id: string, updateData: Prisma.UserUpdateInput): Promise<SafeUser> {
    return await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updatePassword(id: string, passwordHash: string): Promise<User> {
    return await prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }

  async findAndCount(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: any;
    status?: any;
  }): Promise<{ users: SafeUser[]; total: number }> {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phone: { contains: q, mode: "insensitive" } },
      ];
    }

    if (params.role) where.role = params.role;
    if (params.status) where.status = params.status;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          address: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users: users as SafeUser[], total };
  }

  async count(): Promise<number> {
    return await prisma.user.count();
  }

  async logActivity({
    userId,
    action,
    targetTable = "users",
    targetId = null,
  }: {
    userId?: string | null;
    action: string;
    targetTable?: string;
    targetId?: string | null;
  }): Promise<ActivityLog | null> {
    try {
      return await prisma.activityLog.create({
        data: {
          userId: userId || null,
          action,
          targetTable,
          targetId: targetId || null,
        },
      });
    } catch (error: any) {
      console.error("Failed to write activity log:", error.message);
      return null;
    }
  }
}

export default new UserRepository();
