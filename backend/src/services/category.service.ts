import categoryRepository from "../repositories/category.repository";
import { CreateCategoryDto, UpdateCategoryDto } from "../types";

export class CategoryService {
  async getAllCategories(search?: string) {
    return await categoryRepository.findAll(search);
  }

  async getCategoryById(id: string) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      const error: any = new Error("Category not found.");
      error.statusCode = 404;
      throw error;
    }
    return category;
  }

  async createCategory(dto: CreateCategoryDto) {
    if (!dto.name || !dto.name.trim()) {
      const error: any = new Error("Category name is required.");
      error.statusCode = 400;
      throw error;
    }

    const existing = await categoryRepository.findByName(dto.name);
    if (existing) {
      const error: any = new Error("A category with this name already exists.");
      error.statusCode = 409;
      throw error;
    }

    return await categoryRepository.create(dto);
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    await this.getCategoryById(id);

    if (dto.name && dto.name.trim()) {
      const existing = await categoryRepository.findByName(dto.name);
      if (existing && existing.id !== id) {
        const error: any = new Error("A category with this name already exists.");
        error.statusCode = 409;
        throw error;
      }
    }

    return await categoryRepository.update(id, dto);
  }

  async deleteCategory(id: string) {
    const category = await this.getCategoryById(id);
    if (category._count && category._count.books > 0) {
      const error: any = new Error(
        "Cannot delete category that still has associated books."
      );
      error.statusCode = 400;
      throw error;
    }
    return await categoryRepository.delete(id);
  }
}

export default new CategoryService();
