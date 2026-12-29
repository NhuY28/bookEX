import publisherRepository from "../repositories/publisher.repository";
import { CreatePublisherDto, UpdatePublisherDto } from "../types";

export class PublisherService {
  async getAllPublishers(search?: string) {
    return await publisherRepository.findAll(search);
  }

  async getPublisherById(id: string) {
    const publisher = await publisherRepository.findById(id);
    if (!publisher) {
      const error: any = new Error("Publisher not found.");
      error.statusCode = 404;
      throw error;
    }
    return publisher;
  }

  async createPublisher(dto: CreatePublisherDto) {
    if (!dto.name || !dto.name.trim()) {
      const error: any = new Error("Publisher name is required.");
      error.statusCode = 400;
      throw error;
    }

    const existing = await publisherRepository.findByName(dto.name);
    if (existing) {
      const error: any = new Error("A publisher with this name already exists.");
      error.statusCode = 409;
      throw error;
    }

    return await publisherRepository.create(dto);
  }

  async updatePublisher(id: string, dto: UpdatePublisherDto) {
    await this.getPublisherById(id);

    if (dto.name && dto.name.trim()) {
      const existing = await publisherRepository.findByName(dto.name);
      if (existing && existing.id !== id) {
        const error: any = new Error("A publisher with this name already exists.");
        error.statusCode = 409;
        throw error;
      }
    }

    return await publisherRepository.update(id, dto);
  }

  async deletePublisher(id: string) {
    const publisher = await this.getPublisherById(id);
    if (publisher._count && publisher._count.books > 0) {
      const error: any = new Error(
        "Cannot delete publisher that still has associated books."
      );
      error.statusCode = 400;
      throw error;
    }
    return await publisherRepository.delete(id);
  }
}

export default new PublisherService();
