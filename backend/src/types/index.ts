import { Role, UserStatus } from "@prisma/client";

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenPayload {
  id: string;
  email: string;
  role: Role;
  status: UserStatus;
}

export interface RegisterDto {
  fullName: string;
  email: string;
  password: string;
  phone?: string | null;
  address?: string | null;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UpdateProfileDto {
  fullName?: string;
  phone?: string | null;
  address?: string | null;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface AuthResponse {
  user: SafeUser;
  token: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateCategoryDto {
  name: string;
  description?: string | null;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string | null;
}

export interface CreateAuthorDto {
  name: string;
  bio?: string | null;
}

export interface UpdateAuthorDto {
  name?: string;
  bio?: string | null;
}

export interface CreatePublisherDto {
  name: string;
  address?: string | null;
}

export interface UpdatePublisherDto {
  name?: string;
  address?: string | null;
}

export interface CreateBookDto {
  title: string;
  isbn: string;
  categoryId?: string | null;
  publisherId?: string | null;
  publishYear?: number | null;
  description?: string | null;
  coverImage?: string | null;
  totalCopies: number;
  shelfLocation?: string | null;
  authorIds?: string[];
}

export interface UpdateBookDto {
  title?: string;
  isbn?: string;
  categoryId?: string | null;
  publisherId?: string | null;
  publishYear?: number | null;
  description?: string | null;
  coverImage?: string | null;
  totalCopies?: number;
  availableCopies?: number;
  shelfLocation?: string | null;
  authorIds?: string[];
}

export interface BookQueryParams extends PaginationParams {
  categoryId?: string;
  publisherId?: string;
  authorId?: string;
  availableOnly?: boolean;
}

export interface CreateLoanItemDto {
  bookId: string;
  quantity?: number;
}

export interface CreateLoanDto {
  userId?: string; // If admin creates on behalf of a user
  dueDate: string; // ISO string date
  note?: string | null;
  items: CreateLoanItemDto[];
}

export interface ReturnLoanItemDto {
  borrowDetailId: string;
  conditionNote?: string | null;
  fineAmount?: number;
  fineReason?: "OVERDUE" | "LOST" | "DAMAGED";
}

export interface ReturnLoanDto {
  items: ReturnLoanItemDto[];
  note?: string | null;
}

export interface CreateReviewDto {
  rating: number;
  comment?: string | null;
}
