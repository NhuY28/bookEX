import prisma from "../config/database";
import { Book, Prisma } from "@prisma/client";
import { CreateBookDto, UpdateBookDto, BookQueryParams } from "../types";

export class BookRepository {
  async findAndCount(params: BookQueryParams): Promise<{ books: any[]; total: number }> {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.BookWhereInput = {};

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { isbn: { contains: q, mode: "insensitive" } },
      ];
    }

    if (params.categoryId) {
      where.categoryId = params.categoryId;
    }

    if (params.publisherId) {
      where.publisherId = params.publisherId;
    }

    if (params.authorId) {
      where.authors = {
        some: {
          authorId: params.authorId,
        },
      };
    }

    if (params.availableOnly) {
      where.availableCopies = { gt: 0 };
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: { id: true, name: true },
          },
          publisher: {
            select: { id: true, name: true },
          },
          authors: {
            include: {
              author: {
                select: { id: true, name: true },
              },
            },
          },
          _count: {
            select: {
              reviews: true,
              reservations: true,
            },
          },
        },
      }),
      prisma.book.count({ where }),
    ]);

    return { books, total };
  }

  async findById(id: string): Promise<any | null> {
    return await prisma.book.findUnique({
      where: { id },
      include: {
        category: true,
        publisher: true,
        authors: {
          include: {
            author: true,
          },
        },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: {
            borrowDetails: true,
            reservations: true,
            reviews: true,
          },
        },
      },
    });
  }

  async findByIsbn(isbn: string): Promise<Book | null> {
    return await prisma.book.findUnique({
      where: { isbn: isbn.trim() },
    });
  }

  async create(data: CreateBookDto): Promise<any> {
    const {
      title,
      isbn,
      categoryId,
      publisherId,
      publishYear,
      description,
      coverImage,
      totalCopies,
      shelfLocation,
      authorIds,
    } = data;

    return await prisma.book.create({
      data: {
        title: title.trim(),
        isbn: isbn.trim(),
        categoryId: categoryId || null,
        publisherId: publisherId || null,
        publishYear: publishYear ? Number(publishYear) : null,
        description: description?.trim() || null,
        coverImage: coverImage?.trim() || null,
        totalCopies,
        availableCopies: totalCopies,
        shelfLocation: shelfLocation?.trim() || null,
        ...(authorIds && authorIds.length > 0
          ? {
              authors: {
                create: authorIds.map((aId) => ({
                  author: { connect: { id: aId } },
                })),
              },
            }
          : {}),
      },
      include: {
        category: true,
        publisher: true,
        authors: {
          include: { author: true },
        },
      },
    });
  }

  async update(id: string, data: UpdateBookDto): Promise<any> {
    const {
      title,
      isbn,
      categoryId,
      publisherId,
      publishYear,
      description,
      coverImage,
      totalCopies,
      availableCopies,
      shelfLocation,
      authorIds,
    } = data;

    return await prisma.$transaction(async (tx) => {
      if (authorIds !== undefined) {
        await tx.bookAuthor.deleteMany({
          where: { bookId: id },
        });

        if (authorIds.length > 0) {
          await tx.bookAuthor.createMany({
            data: authorIds.map((aId) => ({
              bookId: id,
              authorId: aId,
            })),
          });
        }
      }

      const updatePayload: Prisma.BookUpdateInput = {};
      if (title !== undefined) updatePayload.title = title.trim();
      if (isbn !== undefined) updatePayload.isbn = isbn.trim();
      if (categoryId !== undefined) {
        updatePayload.category = categoryId ? { connect: { id: categoryId } } : { disconnect: true };
      }
      if (publisherId !== undefined) {
        updatePayload.publisher = publisherId ? { connect: { id: publisherId } } : { disconnect: true };
      }
      if (publishYear !== undefined) {
        updatePayload.publishYear = publishYear ? Number(publishYear) : null;
      }
      if (description !== undefined) updatePayload.description = description ? description.trim() : null;
      if (coverImage !== undefined) updatePayload.coverImage = coverImage ? coverImage.trim() : null;
      if (totalCopies !== undefined) updatePayload.totalCopies = totalCopies;
      if (availableCopies !== undefined) updatePayload.availableCopies = availableCopies;
      if (shelfLocation !== undefined) updatePayload.shelfLocation = shelfLocation ? shelfLocation.trim() : null;

      return await tx.book.update({
        where: { id },
        data: updatePayload,
        include: {
          category: true,
          publisher: true,
          authors: {
            include: { author: true },
          },
        },
      });
    });
  }

  async delete(id: string): Promise<Book> {
    return await prisma.book.delete({
      where: { id },
    });
  }

  async adjustAvailableCopies(id: string, delta: number): Promise<Book> {
    return await prisma.book.update({
      where: { id },
      data: {
        availableCopies: {
          increment: delta,
        },
      },
    });
  }

  async count(): Promise<number> {
    return await prisma.book.count();
  }
}

export default new BookRepository();
