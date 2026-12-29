import bookRepository from "../repositories/book.repository";
import categoryRepository from "../repositories/category.repository";
import publisherRepository from "../repositories/publisher.repository";
import prisma from "../config/database";
import { CreateBookDto, UpdateBookDto, BookQueryParams, CreateReviewDto } from "../types";

export class BookService {
  async getAllBooks(params: BookQueryParams) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 10));

    const { books, total } = await bookRepository.findAndCount({
      ...params,
      page,
      limit,
    });

    return {
      data: books,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async getBookById(id: string) {
    const book = await bookRepository.findById(id);
    if (!book) {
      const error: any = new Error("Book not found.");
      error.statusCode = 404;
      throw error;
    }

    const reviews = book.reviews || [];
    const averageRating =
      reviews.length > 0
        ? Number(
            (
              reviews.reduce((acc: number, curr: any) => acc + curr.rating, 0) /
              reviews.length
            ).toFixed(1)
          )
        : null;

    return {
      ...book,
      averageRating,
      totalReviews: reviews.length,
    };
  }

  async createBook(dto: CreateBookDto) {
    const existingIsbn = await bookRepository.findByIsbn(dto.isbn);
    if (existingIsbn) {
      const error: any = new Error("A book with this ISBN already exists.");
      error.statusCode = 409;
      throw error;
    }

    if (dto.categoryId) {
      const cat = await categoryRepository.findById(dto.categoryId);
      if (!cat) {
        const error: any = new Error("Selected category does not exist.");
        error.statusCode = 400;
        throw error;
      }
    }

    if (dto.publisherId) {
      const pub = await publisherRepository.findById(dto.publisherId);
      if (!pub) {
        const error: any = new Error("Selected publisher does not exist.");
        error.statusCode = 400;
        throw error;
      }
    }

    return await bookRepository.create(dto);
  }

  async updateBook(id: string, dto: UpdateBookDto) {
    const book = await bookRepository.findById(id);
    if (!book) {
      const error: any = new Error("Book not found.");
      error.statusCode = 404;
      throw error;
    }

    if (dto.isbn && dto.isbn.trim() !== book.isbn) {
      const existingIsbn = await bookRepository.findByIsbn(dto.isbn);
      if (existingIsbn) {
        const error: any = new Error("A book with this ISBN already exists.");
        error.statusCode = 409;
        throw error;
      }
    }

    if (dto.categoryId) {
      const cat = await categoryRepository.findById(dto.categoryId);
      if (!cat) {
        const error: any = new Error("Selected category does not exist.");
        error.statusCode = 400;
        throw error;
      }
    }

    if (dto.publisherId) {
      const pub = await publisherRepository.findById(dto.publisherId);
      if (!pub) {
        const error: any = new Error("Selected publisher does not exist.");
        error.statusCode = 400;
        throw error;
      }
    }

    return await bookRepository.update(id, dto);
  }

  async deleteBook(id: string) {
    const book = await bookRepository.findById(id);
    if (!book) {
      const error: any = new Error("Book not found.");
      error.statusCode = 404;
      throw error;
    }

    const activeBorrows = await prisma.borrowDetail.count({
      where: {
        bookId: id,
        borrow: {
          status: {
            in: ["BORROWING", "APPROVED", "OVERDUE"],
          },
        },
      },
    });

    if (activeBorrows > 0) {
      const error: any = new Error(
        "Cannot delete book while copies are currently borrowed or approved for loan."
      );
      error.statusCode = 400;
      throw error;
    }

    return await bookRepository.delete(id);
  }

  async addOrUpdateReview(bookId: string, userId: string, dto: CreateReviewDto) {
    await this.getBookById(bookId);

    if (dto.rating < 1 || dto.rating > 5) {
      const error: any = new Error("Rating must be between 1 and 5.");
      error.statusCode = 400;
      throw error;
    }

    return await prisma.review.upsert({
      where: {
        userId_bookId: {
          userId,
          bookId,
        },
      },
      create: {
        userId,
        bookId,
        rating: Math.round(dto.rating),
        comment: dto.comment?.trim() || null,
      },
      update: {
        rating: Math.round(dto.rating),
        comment: dto.comment?.trim() || null,
      },
    });
  }

  async reserveBook(bookId: string, userId: string) {
    const book = await this.getBookById(bookId);

    const existingReservation = await prisma.reservation.findFirst({
      where: {
        bookId,
        userId,
        status: "WAITING",
      },
    });

    if (existingReservation) {
      const error: any = new Error("You already have an active reservation for this book.");
      error.statusCode = 400;
      throw error;
    }

    return await prisma.reservation.create({
      data: {
        bookId,
        userId,
        status: "WAITING",
      },
      include: {
        book: {
          select: { id: true, title: true },
        },
      },
    });
  }
}

export default new BookService();
