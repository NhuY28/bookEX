import { t, useLocale, getLocale } from "../locales";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import type { Book } from "../types";
import { useAuthStore } from "../store/authStore";
import { useLibraryStore } from "../store/libraryStore";
import {
  X,
  Star,
  BookOpen,
  Calendar,
  Building,
  Tag,
  MapPin,
  BookmarkCheck,
  Send,
  Edit2,
  Trash2,
} from "lucide-react";

interface BookDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
  isLoading?: boolean;
  onBorrow: (book: Book) => void;
  onEdit: (book: Book) => void;
  onBookUpdated?: (book: Book) => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  isOpen,
  onClose,
  book,
  isLoading = false,
  onBorrow,
  onEdit,
  onBookUpdated,
}) => {
  useLocale();
  const { user } = useAuthStore();
  const { addReview, reserveBook, deleteBook, fetchBookById, addToast } =
    useLibraryStore();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Close on Escape key press & prevent background body scrolling
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  if (isLoading || !book) {
    return createPortal(
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          className="bg-canvas border border-hairline w-full max-w-sm rounded-lg p-8 text-center text-ink shadow-[0_0_50px_rgba(0,0,0,0.5),0_20px_50px_rgba(0,0,0,0.4)] space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-9 h-9 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-ink-mute font-medium">{t("BookDetailModal.loadingBookDetails")}</p>
        </div>
      </div>,
      document.body
    );
  }

  const isAdmin = user?.role === "ADMIN";

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      addToast(t("BookDetailModal.pleaseSignInToSubmitAReview"), "info");
      return;
    }

    setIsSubmittingReview(true);
    try {
      await addReview(book.id, rating, comment);
      setComment("");
      const updated = await fetchBookById(book.id);
      if (onBookUpdated && updated) {
        onBookUpdated(updated);
      }
    } catch {
      // toast in store
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleReserve = async () => {
    if (!user) {
      addToast(t("BookDetailModal.pleaseSignInToReserveABook"), "info");
      return;
    }
    await reserveBook(book.id);
    const updated = await fetchBookById(book.id);
    if (onBookUpdated && updated) {
      onBookUpdated(updated);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(t("BookDetailModal.areYouSureYouWantToDelete", { value0: book.title }))) {
      await deleteBook(book.id);
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-canvas border border-hairline w-full max-w-3xl rounded-lg shadow-[0_0_50px_rgba(0,0,0,0.5),0_20px_50px_rgba(0,0,0,0.4)] overflow-hidden text-ink max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-hairline-cool bg-canvas-soft shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs px-2 py-0.5 rounded-xs bg-canvas border border-hairline text-ink-mute">
              ISBN: {book.isbn}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-xs font-medium ${
                book.availableCopies > 0
                  ? "bg-primary/15 text-primary-deep"
                  : "bg-accent-tomato/15 text-accent-tomato"
              }`}
            >
              {book.availableCopies > 0
                ? t("BookDetailModal.copiesAvailable", { value0: book.availableCopies })
                : t("BookDetailModal.noCopiesAvailable")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={() => onEdit(book)}
                  className="p-1.5 text-ink-mute hover:text-ink hover:bg-canvas-soft rounded-xs border border-hairline transition-colors"
                  title={t("BookDetailModal.edit")}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 text-accent-tomato hover:bg-accent-tomato/10 rounded-xs border border-accent-tomato/30 transition-colors"
                  title={t("BookDetailModal.deleteBook")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="text-ink-mute hover:text-ink transition-colors p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1">
          {/* Main Info */}
          <div className="flex flex-col sm:flex-row gap-6">
            {book.coverImage ? (
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-40 h-56 object-cover rounded-md border border-hairline shadow-md shrink-0 self-center sm:self-start"
              />
            ) : (
              <div className="w-40 h-56 bg-hairline-cool rounded-md border border-hairline flex flex-col items-center justify-center text-ink-mute p-4 text-center shrink-0 self-center sm:self-start">
                <BookOpen className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-xs">{t("BookDetailModal.noCoverImage")}</span>
              </div>
            )}

            <div className="space-y-3 flex-1 text-xs">
              <h2 className="text-xl font-bold text-ink leading-tight">
                {book.title}
              </h2>

              <div className="flex flex-wrap items-center gap-3 text-ink-mute">
                {book.authors && book.authors.length > 0 && (
                  <span className="font-medium text-ink">{t("BookDetailModal.author")}{book.authors.map((a) => a.author.name).join(", ")}
                  </span>
                )}
                {book.averageRating && (
                  <div className="flex items-center gap-1 bg-accent-yellow/15 text-ink px-2 py-0.5 rounded-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-accent-yellow text-accent-yellow" />
                    <span>{book.averageRating} / 5</span>
                    <span className="text-ink-mute font-normal text-[11px]">
                      ({book.totalReviews || 0}{t("BookDetailModal.reviews")}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-hairline-cool">
                <div className="flex items-center gap-1.5 text-ink-mute">
                  <Tag className="w-3.5 h-3.5 text-primary-deep" />
                  <span>{t("BookDetailModal.category")}</span>
                  <strong className="text-ink">
                    {book.category?.name || t("BookDetailModal.uncategorized")}
                  </strong>
                </div>
                <div className="flex items-center gap-1.5 text-ink-mute">
                  <Building className="w-3.5 h-3.5 text-primary-deep" />
                  <span>{t("BookDetailModal.publisher")}</span>
                  <strong className="text-ink">
                    {book.publisher?.name || "N/A"}
                  </strong>
                </div>
                <div className="flex items-center gap-1.5 text-ink-mute">
                  <Calendar className="w-3.5 h-3.5 text-primary-deep" />
                  <span>{t("BookDetailModal.publicationYear")}</span>
                  <strong className="text-ink">
                    {book.publishYear || "N/A"}
                  </strong>
                </div>
                <div className="flex items-center gap-1.5 text-ink-mute">
                  <MapPin className="w-3.5 h-3.5 text-primary-deep" />
                  <span>{t("BookDetailModal.shelfLocation")}</span>
                  <strong className="text-ink">
                    {book.shelfLocation || t("BookDetailModal.generalShelf")}
                  </strong>
                </div>
              </div>

              {book.description && (
                <div className="pt-2 border-t border-hairline-cool">
                  <p className="text-ink-mute font-medium mb-1">{t("BookDetailModal.summary")}</p>
                  <p className="text-ink leading-relaxed whitespace-pre-line text-xs">
                    {book.description}
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                {book.availableCopies > 0 ? (
                  <button
                    onClick={() => onBorrow(book)}
                    className="w-full sm:w-auto justify-center px-5 py-2.5 bg-primary hover:bg-primary-deep text-on-primary font-semibold rounded-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{t("BookDetailModal.borrowThisBook")}</span>
                  </button>
                ) : (
                  <button
                    onClick={handleReserve}
                    className="w-full sm:w-auto justify-center px-5 py-2.5 bg-ink text-white hover:bg-ink-secondary font-semibold rounded-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <BookmarkCheck className="w-4 h-4 text-primary" />
                    <span>{t("BookDetailModal.reserveThisBook")}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Reviews section */}
          <div className="pt-6 border-t border-hairline-cool space-y-4">
            <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
              <Star className="w-4 h-4 text-accent-yellow fill-accent-yellow" />
              <span>{t("BookDetailModal.readerReviews")}</span>
            </h3>

            {/* Add Review */}
            {user ? (
              <form
                onSubmit={handleReviewSubmit}
                className="p-3 bg-canvas-soft border border-hairline-cool rounded-sm space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium text-ink">{t("BookDetailModal.leaveYourReview")}</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setRating(s)}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            s <= rating
                              ? "fill-accent-yellow text-accent-yellow"
                              : "text-hairline-strong"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder={t("BookDetailModal.writeAShortReviewOfThisBook")}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="flex-1 px-3 py-1.5 border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
                  />
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-3 py-1.5 bg-ink text-white hover:bg-ink-secondary font-medium rounded-sm flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Send className="w-3 h-3" />
                    <span>{t("BookDetailModal.send")}</span>
                  </button>
                </div>
              </form>
            ) : (
              <p className="text-xs text-ink-mute italic">{t("BookDetailModal.signInToLeaveACommentAndRateThis")}</p>
            )}

            {/* Reviews list */}
            <div className="space-y-2">
              {book.reviews && book.reviews.length > 0 ? (
                book.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 border border-hairline-cool rounded-sm text-xs space-y-1 bg-canvas"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">
                        {rev.user.fullName}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3 h-3 fill-accent-yellow text-accent-yellow"
                          />
                        ))}
                      </div>
                    </div>
                    {rev.comment && (
                      <p className="text-ink-mute text-[11px]">{rev.comment}</p>
                    )}
                    <span className="text-[10px] text-ink-mute block">
                      {new Date(rev.createdAt).toLocaleDateString(getLocale())}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-ink-mute italic">{t("BookDetailModal.thisBookHasNoReviewsYet")}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
