import { t, useLocale, getLocale } from "../locales";
import { useState } from "react";
import type { Book } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { X, Calendar, BookOpen } from "lucide-react";

interface LoanRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: Book | null;
}

export const LoanRequestModal: React.FC<LoanRequestModalProps> = ({
  isOpen,
  onClose,
  book,
}) => {
  useLocale();
  const { requestLoan } = useLibraryStore();

  const [days, setDays] = useState(14);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !book) return null;

  const calculateDueDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + Number(days));
    return d;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const dueDate = calculateDueDate().toISOString();
      await requestLoan({
        dueDate,
        items: [{ bookId: book.id, quantity: Number(quantity) }],
        note,
      });
      onClose();
    } catch {
      // error handled in store
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-md rounded-lg shadow-2xl overflow-hidden text-ink">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-cool bg-canvas-soft">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-sm text-ink">{t("LoanRequestModal.requestALoan")}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-ink-mute hover:text-ink transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Book Summary Card */}
          <div className="p-3 bg-canvas-soft border border-hairline-cool rounded-sm flex items-start gap-3">
            {book.coverImage ? (
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-12 h-16 object-cover rounded-xs border border-hairline shrink-0"
              />
            ) : (
              <div className="w-12 h-16 bg-hairline-cool rounded-xs border border-hairline flex items-center justify-center text-ink-mute text-xs shrink-0">{t("LoanRequestModal.cover")}</div>
            )}
            <div className="text-xs">
              <h4 className="font-semibold text-ink line-clamp-1">
                {book.title}
              </h4>
              <p className="text-ink-mute text-[11px] mt-0.5">
                ISBN: {book.isbn}
              </p>
              <p className="text-ink-mute text-[11px]">{t("LoanRequestModal.available")}{" "}
                <span className="font-bold text-primary-deep">
                  {book.availableCopies}
                </span>{" "}
                / {book.totalCopies}{t("LoanRequestModal.copies")}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1">{t("LoanRequestModal.loanPeriodDays")}</label>
            <div className="grid grid-cols-3 gap-2">
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`py-2 text-xs rounded-sm border transition-colors cursor-pointer font-medium ${
                    days === d
                      ? "bg-primary text-on-primary border-primary"
                      : "bg-canvas border-hairline text-ink hover:bg-canvas-soft"
                  }`}
                >
                  {d}{t("LoanRequestModal.days")}</button>
              ))}
            </div>
            <p className="text-[11px] text-ink-mute mt-1 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-primary-deep" />{t("LoanRequestModal.expectedDueDate")}{calculateDueDate().toLocaleDateString(getLocale())}
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1">{t("LoanRequestModal.numberOfCopies")}</label>
            <input
              type="number"
              min={1}
              max={book.availableCopies}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(1, parseInt(e.target.value) || 1))
              }
              className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1">{t("LoanRequestModal.noteToTheLibrarian")}</label>
            <textarea
              rows={2}
              placeholder={t("LoanRequestModal.exampleBorrowingForACourseEssay")}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-hairline rounded-sm text-xs font-medium hover:bg-canvas-soft text-ink cursor-pointer"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              disabled={isSubmitting || book.availableCopies < 1}
              className="px-4 py-2 bg-primary hover:bg-primary-deep text-on-primary rounded-sm text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            >{t("LoanRequestModal.confirmLoan")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
