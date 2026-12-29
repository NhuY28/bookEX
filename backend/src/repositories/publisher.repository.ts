import prisma from "../config/database";
import { Publisher } from "@prisma/client";
import { CreatePublisherDto, UpdatePublisherDto } from "../types";

export class PublisherRepository {
  async findAll(search?: string): Promise<any[]> {
    return await prisma.publisher.findMany({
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
    return await prisma.publisher.findUnique({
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

  async findByName(name: string): Promise<Publisher | null> {
    return await prisma.publisher.findFirst({
      where: { name: { equals: name.trim(), mode: "insensitive" } },
    });
  }

  async create(data: CreatePublisherDto): Promise<Publisher> {
    return await prisma.publisher.create({
      data: {
        name: data.name.trim(),
        address: data.address?.trim() || null,
      },
    });
  }

  async update(id: string, data: UpdatePublisherDto): Promise<Publisher> {
    return await prisma.publisher.update({
      where: { id },
      data: {
        ...(data.name ? { name: data.name.trim() } : {}),
        ...(data.address !== undefined
          ? { address: data.address?.trim() || null }
          : {}),
      },
    });
  }

  async delete(id: string): Promise<Publisher> {
    return await prisma.publisher.delete({
      where: { id },
    });
  }

  async count(): Promise<number> {
    return await prisma.publisher.count();
  }
}

export default new PublisherRepository();
