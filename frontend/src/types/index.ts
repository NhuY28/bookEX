export type Role = "USER" | "ADMIN";
export type UserStatus = "ACTIVE" | "LOCKED";
export type BorrowStatus =
  | "PENDING"
  | "APPROVED"
  | "BORROWING"
  | "RETURNED"
  | "REJECTED"
  | "OVERDUE";
export type FineStatus = "UNPAID" | "PAID";
export type FineReason = "OVERDUE" | "LOST" | "DAMAGED";
export type ReservationStatus = "WAITING" | "NOTIFIED" | "CANCELLED" | "FULFILLED";

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
  stats?: {
    activeLoansCount: number;
    unpaidFinesCount: number;
    totalUnpaidFineAmount: number;
  };
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  _count?: {
    books: number;
  };
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  _count?: {
    books: number;
  };
}

export interface Publisher {
  id: string;
  name: string;
  address: string | null;
  _count?: {
    books: number;
  };
}

export interface BookAuthorRelation {
  authorId: string;
  author: {
    id: string;
    name: string;
  };
}

export interface BookReview {
  id: string;
  userId: string;
  bookId: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    id: string;
    fullName: string;
  };
}

export interface Book {
  id: string;
  title: string;
  isbn: string;
  categoryId: string | null;
  publisherId: string | null;
  publishYear: number | null;
  description: string | null;
  coverImage: string | null;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string | null;
  createdAt: string;
  category?: {
    id: string;
    name: string;
  } | null;
  publisher?: {
    id: string;
    name: string;
  } | null;
  authors?: BookAuthorRelation[];
  reviews?: BookReview[];
  averageRating?: number | null;
  totalReviews?: number;
  _count?: {
    reviews: number;
    reservations: number;
    borrowDetails: number;
  };
}

export interface BorrowDetail {
  id: string;
  borrowId: string;
  bookId: string;
  quantity: number;
  returnDate: string | null;
  conditionNote: string | null;
  book: {
    id: string;
    title: string;
    isbn: string;
    coverImage: string | null;
  };
  fines?: Fine[];
}

export interface BorrowRecord {
  id: string;
  userId: string;
  approvedBy: string | null;
  requestDate: string;
  borrowDate: string | null;
  dueDate: string | null;
  status: BorrowStatus;
  note: string | null;
  user?: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
  };
  approver?: {
    id: string;
    fullName: string;
  } | null;
  details: BorrowDetail[];
}

export interface Fine {
  id: string;
  borrowDetailId: string;
  userId: string;
  amount: number | string;
  reason: FineReason;
  status: FineStatus;
  createdAt: string;
  paidAt: string | null;
  user?: {
    id: string;
    fullName: string;
    email: string;
  };
  borrowDetail?: {
    book: {
      id: string;
      title: string;
      isbn: string;
    };
  };
}

export interface DashboardStats {
  books: {
    totalTitles: number;
    totalCopies: number;
    availableCopies: number;
  };
  users: {
    total: number;
  };
  loans: {
    pending: number;
    borrowing: number;
    overdue: number;
  };
  fines: {
    unpaidCount: number;
    unpaidAmount: number;
  };
  popularBooks: Array<{
    id: string;
    title: string;
    coverImage: string | null;
    borrowedCount: number;
  }>;
  recentLoans: BorrowRecord[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BookPayload {
  title: string;
  isbn: string;
  categoryId: string | null;
  publisherId: string | null;
  publishYear: number | null;
  description: string | null;
  coverImage: string | null;
  totalCopies: number;
  shelfLocation: string | null;
  authorIds: string[];
}

export interface ReturnLoanPayload {
  items: Array<{
    borrowDetailId: string;
    conditionNote: string;
    fineAmount?: number;
    fineReason?: FineReason;
  }>;
  note?: string;
}
