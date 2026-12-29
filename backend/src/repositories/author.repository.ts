import prisma from "../config/database";
import { Author } from "@prisma/client";
import { CreateAuthorDto, UpdateAuthorDto } from "../types";

export class AuthorRepository {
  async findAll(search?: string): Promise<any[]> {
    return await prisma.author.findMany({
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
    return await prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          include: {
            book: {
              select: {
                id: true,
                title: true,
                isbn: true,
                coverImage: true,
                availableCopies: true,
              },
            },
          },
        },
        _count: {
          select: { books: true },
        },
      },
    });
  }

  async create(data: CreateAuthorDto): Promise<Author> {
    return await prisma.author.create({
      data: {
        name: data.name.trim(),
        bio: data.bio?.trim() || null,
      },
    });
  }

  async update(id: string, data: UpdateAuthorDto): Promise<Author> {
    return await prisma.author.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.bio !== undefined ? { bio: data.bio?.trim() || null } : {}),
      },
    });
  }

  async delete(id: string): Promise<Author> {
    return await prisma.author.delete({
      where: { id },
    });
  }

  async count(): Promise<number> {
    return await prisma.author.count();
  }
}

export default new AuthorRepository();
