import authorRepository from "../repositories/author.repository";
import { CreateAuthorDto, UpdateAuthorDto } from "../types";

export class AuthorService {
  async getAllAuthors(search?: string) {
    return await authorRepository.findAll(search);
  }

  async getAuthorById(id: string) {
    const author = await authorRepository.findById(id);
    if (!author) {
      const error: any = new Error("Author not found.");
      error.statusCode = 404;
      throw error;
    }
    return author;
  }

  async createAuthor(dto: CreateAuthorDto) {
    if (!dto.name || !dto.name.trim()) {
      const error: any = new Error("Author name is required.");
      error.statusCode = 400;
      throw error;
    }
    return await authorRepository.create(dto);
  }

  async updateAuthor(id: string, dto: UpdateAuthorDto) {
    await this.getAuthorById(id);
    return await authorRepository.update(id, dto);
  }

  async deleteAuthor(id: string) {
    const author = await this.getAuthorById(id);
    if (author._count && author._count.books > 0) {
      const error: any = new Error(
        "Cannot delete author who has associated books in the system."
      );
      error.statusCode = 400;
      throw error;
    }
    return await authorRepository.delete(id);
  }
}

export default new AuthorService();
