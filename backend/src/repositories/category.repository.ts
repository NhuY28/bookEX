import prisma from "../config/database";
import { Category } from "@prisma/client";
import { CreateCategoryDto, UpdateCategoryDto } from "../types";

export class CategoryRepository {
  async findAll(search?: string): Promise<any[]> {
    return await prisma.category.findMany({
      where: search
        ? {
            name: { contains: search, mode: "insensitive" },
          }
        : undefined,
      include: {
        _count: {
          select: { books: true },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  async findById(id: string): Promise<any | null> {
    return await prisma.category.findUnique({
      where: { id },
      include: {
        books: {
          select: {
            id: true,
            title: true,
            isbn: true,
            coverImage: true,
            availableCopies: true,
          },
        },
        _count: {
          select: { books: true },
        },
      },
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return await prisma.category.findUnique({
      where: { name: name.trim() },
    });
  }

  async create(data: CreateCategoryDto): Promise<Category> {
    return await prisma.category.create({
      data: {
        name: data.name.trim(),
        description: data.description?.trim() || null,
      },
    });
  }

  async update(id: string, data: UpdateCategoryDto): Promise<Category> {
    return await prisma.category.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.description !== undefined
          ? { description: data.description?.trim() || null }
          : {}),
      },
    });
  }

  async delete(id: string): Promise<Category> {
    return await prisma.category.delete({
      where: { id },
    });
  }

  async count(): Promise<number> {
    return await prisma.category.count();
  }
}

export default new CategoryRepository();
