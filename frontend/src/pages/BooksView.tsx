import { t, useLocale } from "../locales";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Book } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  Search,
  Plus,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { BookFormModal } from "../components/BookFormModal";
import { BookDetailModal } from "../components/BookDetailModal";
import { LoanRequestModal } from "../components/LoanRequestModal";

export const BooksView: React.FC = () => {
  useLocale();
  const navigate = useNavigate();
  const { id: routeBookId } = useParams<{ id?: string }>();

  const {
    books,
    booksPagination,
    categories,
    publishers,
    authors,
    bookSearch,
    setBookSearch,
    selectedCategoryId,
    setSelectedCategoryId,
    selectedPublisherId,
    setSelectedPublisherId,
    selectedAuthorId,
    setSelectedAuthorId,
    availableOnly,
    setAvailableOnly,
    bookPage,
    setBookPage,
    fetchBooks,
    fetchBookById,
    fetchCategories,
    fetchPublishers,
    fetchAuthors,
  } = useLibraryStore();

  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  // Modals state
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [selectedBookForEdit, setSelectedBookForEdit] = useState<Book | null>(
    null,
  );
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [selectedBookForLoan, setSelectedBookForLoan] = useState<Book | null>(
    null,
  );

  useEffect(() => {
    fetchCategories();
    fetchPublishers();
    fetchAuthors();
  }, [fetchCategories, fetchPublishers, fetchAuthors]);

  useEffect(() => {
    fetchBooks();
  }, [
    bookSearch,
    selectedCategoryId,
    selectedPublisherId,
    selectedAuthorId,
    availableOnly,
    bookPage,
    fetchBooks,
  ]);

  // Synchronize route with BookDetailModal
  useEffect(() => {
    if (!routeBookId) return;

    let cancelled = false;
    fetchBookById(routeBookId)
      .then((book) => {
        if (!cancelled) {
          setDetailBook(book);
        }
      })
      .catch(() => {
        if (!cancelled) {
          navigate("/books", { replace: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [routeBookId, fetchBookById, navigate]);

  const selectedBookForDetail = routeBookId
    ? detailBook?.id === routeBookId
      ? detailBook
      : books.find((b) => b.id === routeBookId) ?? null
    : null;
  const isLoadingDetail = Boolean(routeBookId) && !selectedBookForDetail;

  const handleOpenCreate = () => {
    setSelectedBookForEdit(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (book: Book) => {
    setSelectedBookForEdit(book);
    setFormModalOpen(true);
  };

  const handleOpenDetail = (book: Book) => {
    setDetailBook(book);
    navigate(`/books/${book.id}`);
  };

  const handleCloseDetail = () => {
    navigate("/books");
  };

  const handleOpenBorrow = (book: Book) => {
    setSelectedBookForLoan(book);
    setLoanModalOpen(true);
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">{t("BooksView.libraryCatalog")}</h2>
          <p className="text-xs text-ink-mute">{t("BooksView.total")}{booksPagination.total}{t("BooksView.titlesInTheSystem")}</p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenCreate}
            className="px-3.5 py-2 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs rounded-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t("BooksView.addNewBook")}</span>
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="p-3 bg-canvas border border-hairline rounded-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          {/* Search text */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-mute-2 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder={t("BooksView.bookTitleISBN")}
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
            />
          </div>

          {/* Category */}
          <select
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
          >
            <option value="">{t("BooksView.allCategories")}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Publisher */}
          <select
            value={selectedPublisherId}
            onChange={(e) => setSelectedPublisherId(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
          >
            <option value="">{t("BooksView.allPublishers")}</option>
            {publishers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Author */}
          <select
            value={selectedAuthorId}
            onChange={(e) => setSelectedAuthorId(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
          >
            <option value="">{t("BooksView.allAuthors")}</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Available only toggle */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1 border-t border-hairline-cool text-xs">
          <label className="flex items-center gap-2 cursor-pointer text-ink select-none">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded-xs text-primary focus:ring-primary"
            />
            <span>{t("BooksView.onlyShowBooksWithAvailableCopies")}</span>
          </label>

          {(bookSearch ||
            selectedCategoryId ||
            selectedPublisherId ||
            selectedAuthorId ||
            availableOnly) && (
            <button
              onClick={() => {
                setBookSearch("");
                setSelectedCategoryId("");
                setSelectedPublisherId("");
                setSelectedAuthorId("");
                setAvailableOnly(false);
              }}
              className="text-[11px] text-accent-tomato hover:underline cursor-pointer"
            >{t("BooksView.resetFilters")}</button>
          )}
        </div>
      </div>

      {/* Book Grid Cards */}
      {books.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-hairline rounded-sm bg-canvas-soft">
          <BookOpen className="w-10 h-10 text-ink-mute mx-auto mb-3 opacity-40" />
          <h4 className="text-sm font-semibold text-ink">{t("BooksView.noMatchingBooksFound")}</h4>
          <p className="text-xs text-ink-mute mt-1">{t("BooksView.tryADifferentKeywordOrAdjustTheFilters")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {books.map((book) => {
            const isAvailable = book.availableCopies > 0;
            const authorNames =
              book.authors && book.authors.length > 0
                ? book.authors.map((a) => a.author.name).join(", ")
                : t("BooksView.unknownAuthor");

            return (
              <div
                key={book.id}
                onClick={() => handleOpenDetail(book)}
                className="group bg-canvas border border-hairline rounded-md overflow-hidden hover:border-ink transition-all flex flex-col justify-between cursor-pointer hover:shadow-lg hover:-translate-y-0.5 duration-200"
              >
                {/* Book Cover */}
                <div className="aspect-[3/4] w-full bg-canvas-soft relative overflow-hidden flex items-center justify-center border-b border-hairline-cool">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6 text-ink-mute/50">
                      <BookOpen className="w-12 h-12 mb-2 stroke-[1.2]" />
                      <span className="text-[11px] tracking-wider uppercase text-ink-mute">{t("Logo.digitalLibrary")}</span>
                    </div>
                  )}

                  {/* Availability Badge */}
                  <div className="absolute top-2.5 right-2.5 z-10">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded-xs shadow-xs ${
                        isAvailable
                          ? "bg-primary text-ink border border-primary-deep/40"
                          : "bg-ink text-white"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isAvailable ? "bg-white" : "bg-accent-tomato"
                        }`}
                      />
                      {isAvailable
                        ? t("BookDetailModal.copiesAvailable", { value0: book.availableCopies })
                        : t("BooksView.unavailable")}
                    </span>
                  </div>

                  {/* Category Pill over Cover */}
                  {book.category && (
                    <div className="absolute bottom-2.5 left-2.5 z-10">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-xs bg-canvas/90 backdrop-blur-xs text-ink border border-hairline shadow-2xs truncate max-w-[140px] inline-block">
                        {book.category.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Book Details */}
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <h4
                      className="font-semibold text-sm text-ink group-hover:text-primary-deep transition-colors line-clamp-2 leading-snug"
                      title={book.title}
                    >
                      {book.title}
                    </h4>
                    <p
                      className="text-xs text-ink-mute line-clamp-1"
                      title={authorNames}
                    >
                      {authorNames}
                    </p>
                  </div>

                  {/* Metadata */}
                  <div className="pt-2.5 border-t border-hairline-cool flex items-center justify-between text-[11px] text-ink-mute">
                    <span
                      className="truncate max-w-[180px]"
                      title={book.publisher?.name || undefined}
                    >
                      {book.publisher?.name || t("BooksView.generalPublisher")}
                    </span>
                    <span>
                      {book.publishYear ? t("BooksView.year", { value0: book.publishYear }) : ""}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {booksPagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs text-ink-mute">
          <span>
            {t("common.page", { current: booksPagination.page, total: booksPagination.totalPages })}{t("BooksView.total2")}{" "}
            {booksPagination.total}{t("BooksView.books")}</span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={booksPagination.page <= 1}
              onClick={() => setBookPage(bookPage - 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={booksPagination.page >= booksPagination.totalPages}
              onClick={() => setBookPage(bookPage + 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <BookFormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        bookToEdit={selectedBookForEdit}
      />

      <BookDetailModal
        isOpen={Boolean(routeBookId)}
        onClose={handleCloseDetail}
        book={selectedBookForDetail}
        isLoading={isLoadingDetail}
        onBookUpdated={(updated) => setDetailBook(updated)}
        onBorrow={(book) => {
          handleCloseDetail();
          handleOpenBorrow(book);
        }}
        onEdit={(book) => {
          handleCloseDetail();
          handleOpenEdit(book);
        }}
      />

      <LoanRequestModal
        isOpen={loanModalOpen}
        onClose={() => setLoanModalOpen(false)}
        book={selectedBookForLoan}
      />
    </div>
  );
};
