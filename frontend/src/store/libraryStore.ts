import { t, translateBorrowStatus } from "../locales";
import { create } from "zustand";
import api, { getErrorMessage } from "../lib/api";
import type {
  Book,
  BookPayload,
  Category,
  Author,
  Publisher,
  BorrowRecord,
  Fine,
  SafeUser,
  DashboardStats,
  Pagination,
  ReturnLoanPayload,
} from "../types";

export interface Toast {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

interface LibraryState {
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: (open: boolean) => void;

  // Search & Filter state for books
  bookSearch: string;
  setBookSearch: (search: string) => void;
  selectedCategoryId: string;
  setSelectedCategoryId: (catId: string) => void;
  selectedPublisherId: string;
  setSelectedPublisherId: (pubId: string) => void;
  selectedAuthorId: string;
  setSelectedAuthorId: (authId: string) => void;
  availableOnly: boolean;
  setAvailableOnly: (avail: boolean) => void;
  bookPage: number;
  setBookPage: (page: number) => void;

  // Data states
  books: Book[];
  booksPagination: Pagination;
  categories: Category[];
  authors: Author[];
  publishers: Publisher[];
  loans: BorrowRecord[];
  loansPagination: Pagination;
  fines: Fine[];
  finesPagination: Pagination;
  users: SafeUser[];
  usersPagination: Pagination;
  dashboardStats: DashboardStats | null;
  isLoading: boolean;

  // Toasts
  toasts: Toast[];
  addToast: (message: string, type?: "success" | "error" | "info") => void;
  removeToast: (id: string) => void;

  // Fetch functions
  fetchBooks: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchAuthors: () => Promise<void>;
  fetchPublishers: () => Promise<void>;
  fetchLoans: (userId?: string, status?: string, page?: number) => Promise<void>;
  fetchFines: (userId?: string, status?: string, page?: number) => Promise<void>;
  fetchUsers: (search?: string, role?: string, status?: string, page?: number) => Promise<void>;
  fetchDashboardStats: () => Promise<void>;

  // Actions
  createBook: (data: BookPayload) => Promise<void>;
  updateBook: (id: string, data: Partial<BookPayload>) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  fetchBookById: (id: string) => Promise<Book>;
  addReview: (bookId: string, rating: number, comment?: string) => Promise<void>;
  reserveBook: (bookId: string) => Promise<void>;

  requestLoan: (data: { dueDate: string; items: { bookId: string; quantity: number }[]; note?: string }) => Promise<void>;
  updateLoanStatus: (loanId: string, status: string) => Promise<void>;
  returnLoan: (loanId: string, data: ReturnLoanPayload) => Promise<void>;
  payFine: (fineId: string) => Promise<void>;

  createCategory: (data: { name: string; description?: string }) => Promise<string | undefined>;
  updateCategory: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  createAuthor: (data: { name: string; bio?: string }) => Promise<string | undefined>;
  updateAuthor: (id: string, data: { name?: string; bio?: string }) => Promise<void>;
  deleteAuthor: (id: string) => Promise<void>;

  createPublisher: (data: { name: string; address?: string }) => Promise<string | undefined>;
  updatePublisher: (id: string, data: { name?: string; address?: string }) => Promise<void>;
  deletePublisher: (id: string) => Promise<void>;

  updateUserStatus: (id: string, status: "ACTIVE" | "LOCKED") => Promise<void>;
  updateUserRole: (id: string, role: "USER" | "ADMIN") => Promise<void>;
}

const failWithToast = (
  addToast: LibraryState["addToast"],
  err: unknown,
  fallback: string,
): never => {
  const msg = getErrorMessage(err, fallback);
  addToast(msg, "error");
  throw new Error(msg, { cause: err });
};

export const useLibraryStore = create<LibraryState>((set, get) => ({
  isMobileSidebarOpen: false,
  setIsMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),

  bookSearch: "",
  setBookSearch: (search) => set({ bookSearch: search, bookPage: 1 }),
  selectedCategoryId: "",
  setSelectedCategoryId: (catId) => set({ selectedCategoryId: catId, bookPage: 1 }),
  selectedPublisherId: "",
  setSelectedPublisherId: (pubId) => set({ selectedPublisherId: pubId, bookPage: 1 }),
  selectedAuthorId: "",
  setSelectedAuthorId: (authId) => set({ selectedAuthorId: authId, bookPage: 1 }),
  availableOnly: false,
  setAvailableOnly: (avail) => set({ availableOnly: avail, bookPage: 1 }),
  bookPage: 1,
  setBookPage: (page) => set({ bookPage: page }),

  books: [],
  booksPagination: { total: 0, page: 1, limit: 12, totalPages: 1 },
  categories: [],
  authors: [],
  publishers: [],
  loans: [],
  loansPagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
  fines: [],
  finesPagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
  users: [],
  usersPagination: { total: 0, page: 1, limit: 10, totalPages: 1 },
  dashboardStats: null,
  isLoading: false,

  toasts: [],
  addToast: (message, type = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },
  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  fetchBooks: async () => {
    set({ isLoading: true });
    try {
      const {
        bookSearch,
        selectedCategoryId,
        selectedPublisherId,
        selectedAuthorId,
        availableOnly,
        bookPage,
      } = get();

      const params: Record<string, string | number | boolean> = {
        page: bookPage,
        limit: 12,
      };
      if (bookSearch) params.search = bookSearch;
      if (selectedCategoryId) params.categoryId = selectedCategoryId;
      if (selectedPublisherId) params.publisherId = selectedPublisherId;
      if (selectedAuthorId) params.authorId = selectedAuthorId;
      if (availableOnly) params.availableOnly = true;

      const res = await api.get("/books", { params });
      set({
        books: res.data.data,
        booksPagination: res.data.pagination,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const res = await api.get("/categories");
      set({ categories: res.data.data });
    } catch {
      // ignore
    }
  },

  fetchAuthors: async () => {
    try {
      const res = await api.get("/authors");
      set({ authors: res.data.data });
    } catch {
      // ignore
    }
  },

  fetchPublishers: async () => {
    try {
      const res = await api.get("/publishers");
      set({ publishers: res.data.data });
    } catch {
      // ignore
    }
  },

  fetchLoans: async (userId, status, page = 1) => {
    set({ isLoading: true });
    try {
      const params: Record<string, string | number> = { page, limit: 10 };
      if (userId) params.userId = userId;
      if (status) params.status = status;

      // Use /loans for admin, or /loans/my-loans if not admin
      const res = await api.get("/loans", { params });
      set({
        loans: res.data.data,
        loansPagination: res.data.pagination,
        isLoading: false,
      });
    } catch {
      // Fallback to my-loans if standard /loans is forbidden for regular member
      try {
        const res = await api.get("/loans/my-loans", { params: { page, limit: 10 } });
        set({
          loans: res.data.data,
          loansPagination: res.data.pagination,
          isLoading: false,
        });
      } catch {
        set({ isLoading: false });
      }
    }
  },

  fetchFines: async (userId, status, page = 1) => {
    set({ isLoading: true });
    try {
      const params: Record<string, string | number> = { page, limit: 10 };
      if (userId) params.userId = userId;
      if (status) params.status = status;
      const res = await api.get("/loans/fines", { params });
      set({
        fines: res.data.data,
        finesPagination: res.data.pagination,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchUsers: async (search, role, status, page = 1) => {
    set({ isLoading: true });
    try {
      const params: Record<string, string | number> = { page, limit: 10 };
      if (search) params.search = search;
      if (role) params.role = role;
      if (status) params.status = status;
      const res = await api.get("/users", { params });
      set({
        users: res.data.data,
        usersPagination: res.data.pagination,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchDashboardStats: async () => {
    try {
      const res = await api.get("/dashboard/stats");
      set({ dashboardStats: res.data.data });
    } catch {
      // ignore
    }
  },

  createBook: async (data) => {
    try {
      await api.post("/books", data);
      get().addToast(t("libraryStore.bookAddedSuccessfully"));
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotAddBook"));
    }
  },

  updateBook: async (id, data) => {
    try {
      await api.put(`/books/${id}`, data);
      get().addToast(t("libraryStore.bookUpdatedSuccessfully"));
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateBook"));
    }
  },

  deleteBook: async (id) => {
    try {
      await api.delete(`/books/${id}`);
      get().addToast(t("libraryStore.bookDeletedSuccessfully"));
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotDeleteBook"));
    }
  },

  fetchBookById: async (id) => {
    try {
      const res = await api.get(`/books/${id}`);
      return res.data.data;
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotLoadBookDetails"));
    }
  },

  addReview: async (bookId, rating, comment) => {
    try {
      await api.post(`/books/${bookId}/reviews`, { rating, comment });
      get().addToast(t("libraryStore.reviewSubmittedSuccessfully"));
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotSubmitReview"));
    }
  },

  reserveBook: async (bookId) => {
    try {
      await api.post(`/books/${bookId}/reservations`);
      get().addToast(t("libraryStore.bookReservedSuccessfully"));
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotReserveBook"));
    }
  },

  requestLoan: async (data) => {
    try {
      await api.post("/loans", data);
      get().addToast(t("libraryStore.loanRequestedSuccessfully"));
      await get().fetchBooks();
      await get().fetchLoans();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotRequestALoan"));
    }
  },

  updateLoanStatus: async (loanId, status) => {
    try {
      await api.put(`/loans/${loanId}/status`, { status });
      get().addToast(t("libraryStore.loanStatusUpdatedTo", { value0: translateBorrowStatus(status) }));
      await get().fetchLoans();
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateLoan"));
    }
  },

  returnLoan: async (loanId, data) => {
    try {
      await api.post(`/loans/${loanId}/return`, data);
      get().addToast(t("libraryStore.bookReturnProcessedSuccessfully"));
      await get().fetchLoans();
      await get().fetchBooks();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotReturnBooks"));
    }
  },

  payFine: async (fineId) => {
    try {
      await api.put(`/loans/fines/${fineId}/pay`);
      get().addToast(t("libraryStore.finePaymentConfirmedSuccessfully"));
      await get().fetchFines();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotPayFine"));
    }
  },

  createCategory: async (data) => {
    try {
      const res = await api.post("/categories", data);
      get().addToast(t("libraryStore.categoryAddedSuccessfully"));
      await get().fetchCategories();
      return res.data?.data?.id as string | undefined;
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotAddCategory"));
    }
  },

  updateCategory: async (id, data) => {
    try {
      await api.put(`/categories/${id}`, data);
      get().addToast(t("libraryStore.categoryUpdatedSuccessfully"));
      await get().fetchCategories();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateCategory"));
    }
  },

  deleteCategory: async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      get().addToast(t("libraryStore.categoryDeletedSuccessfully"));
      await get().fetchCategories();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotDeleteCategory"));
    }
  },

  createAuthor: async (data) => {
    try {
      const res = await api.post("/authors", data);
      get().addToast(t("libraryStore.authorAddedSuccessfully"));
      await get().fetchAuthors();
      return res.data?.data?.id as string | undefined;
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotAddAuthor"));
    }
  },

  updateAuthor: async (id, data) => {
    try {
      await api.put(`/authors/${id}`, data);
      get().addToast(t("libraryStore.authorUpdatedSuccessfully"));
      await get().fetchAuthors();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateAuthor"));
    }
  },

  deleteAuthor: async (id) => {
    try {
      await api.delete(`/authors/${id}`);
      get().addToast(t("libraryStore.authorDeletedSuccessfully"));
      await get().fetchAuthors();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotDeleteAuthor"));
    }
  },

  createPublisher: async (data) => {
    try {
      const res = await api.post("/publishers", data);
      get().addToast(t("libraryStore.publisherAddedSuccessfully"));
      await get().fetchPublishers();
      return res.data?.data?.id as string | undefined;
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotAddPublisher"));
    }
  },

  updatePublisher: async (id, data) => {
    try {
      await api.put(`/publishers/${id}`, data);
      get().addToast(t("libraryStore.publisherUpdatedSuccessfully"));
      await get().fetchPublishers();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdatePublisher"));
    }
  },

  deletePublisher: async (id) => {
    try {
      await api.delete(`/publishers/${id}`);
      get().addToast(t("libraryStore.publisherDeletedSuccessfully"));
      await get().fetchPublishers();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotDeletePublisher"));
    }
  },

  updateUserStatus: async (id, status) => {
    try {
      await api.put(`/users/${id}/status`, { status });
      get().addToast(t("libraryStore.account", { value0: status === "ACTIVE" ? t("common.unlocked") : t("common.locked") }));
      await get().fetchUsers();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateStatus"));
    }
  },

  updateUserRole: async (id, role) => {
    try {
      await api.put(`/users/${id}/role`, { role });
      get().addToast(t("libraryStore.roleChangedTo", { value0: role }));
      await get().fetchUsers();
    } catch (err) {
      failWithToast(get().addToast, err, t("libraryStore.couldNotUpdateRole"));
    }
  },
}));
