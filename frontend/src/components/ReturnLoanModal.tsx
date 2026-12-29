import { t, useLocale, getLocale } from "../locales";
import { useState } from "react";
import type { BorrowRecord, FineReason } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { X, CheckCircle, AlertTriangle } from "lucide-react";

interface ReturnLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  loan: BorrowRecord | null;
}

export const ReturnLoanModal: React.FC<ReturnLoanModalProps> = ({
  isOpen,
  onClose,
  loan,
}) => {
  useLocale();
  const { returnLoan } = useLibraryStore();
  const [conditionNote, setConditionNote] = useState(t("ReturnLoanModal.bookIntactInGoodCondition"));
  const [fineAmount, setFineAmount] = useState<number>(0);
  const [fineReason, setFineReason] = useState<"OVERDUE" | "LOST" | "DAMAGED">(
    "OVERDUE",
  );
  const [returnNote, setReturnNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !loan) return null;

  const isOverdue =
    loan.dueDate &&
    new Date() > new Date(loan.dueDate) &&
    loan.status !== "RETURNED";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const items = loan.details.map((detail) => ({
        borrowDetailId: detail.id,
        conditionNote,
        fineAmount: Number(fineAmount) || undefined,
        fineReason: fineAmount > 0 ? fineReason : undefined,
      }));

      await returnLoan(loan.id, {
        items,
        note: returnNote || undefined,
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
      <div className="bg-canvas border border-hairline w-full max-w-lg rounded-lg shadow-2xl overflow-hidden text-ink">
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-cool bg-canvas-soft">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-sm text-ink">{t("ReturnLoanModal.confirmReturnCheckCondition")}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-ink-mute hover:text-ink transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-3 bg-canvas-soft border border-hairline-cool rounded-sm text-xs space-y-1">
            <p>
              <span className="text-ink-mute font-medium">{t("ReturnLoanModal.borrower")}</span>
              <strong className="text-ink">{loan.user?.fullName}</strong> (
              {loan.user?.email})
            </p>
            <p>
              <span className="text-ink-mute font-medium">{t("ReturnLoanModal.dueDate")}</span>
              <span className="">
                {loan.dueDate
                  ? new Date(loan.dueDate).toLocaleDateString(getLocale())
                  : t("ReturnLoanModal.notSet")}
              </span>
              {isOverdue && (
                <span className="ml-2 text-accent-tomato font-semibold">{t("ReturnLoanModal.overdue")}</span>
              )}
            </p>
            <div className="mt-2 pt-2 border-t border-hairline-cool">
              <span className="text-ink-mute font-medium">{t("ReturnLoanModal.booksBeingReturned")}</span>
              <ul className="list-disc pl-4 mt-1 space-y-0.5">
                {loan.details.map((d) => (
                  <li key={d.id} className="font-medium text-ink">
                    {d.book.title} - {t("common.quantity")}: {d.quantity}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1">{t("ReturnLoanModal.conditionUponReturn")}</label>
            <input
              type="text"
              required
              value={conditionNote}
              onChange={(e) => setConditionNote(e.target.value)}
              placeholder={t("ReturnLoanModal.intactTornCoverMissingPages")}
              className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
            />
          </div>

          <div className="p-3 bg-canvas-soft border border-hairline-cool rounded-sm space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <AlertTriangle className="w-3.5 h-3.5 text-accent-yellow" />
              <span>{t("ReturnLoanModal.fineForViolationsOverdueDamageIfApplicable")}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-ink-mute mb-1">{t("ReturnLoanModal.fineAmountVND")}</label>
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={fineAmount}
                  onChange={(e) => setFineAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas "
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-ink-mute mb-1">{t("ReturnLoanModal.fineReason")}</label>
                <select
                  value={fineReason}
                  onChange={(e) => setFineReason(e.target.value as FineReason)}
                  disabled={fineAmount <= 0}
                  className="w-full px-3 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas disabled:opacity-50"
                >
                  <option value="OVERDUE">{t("ReturnLoanModal.overdueOVERDUE")}</option>
                  <option value="DAMAGED">{t("ReturnLoanModal.damagedBookDAMAGED")}</option>
                  <option value="LOST">{t("ReturnLoanModal.lostBookLOST")}</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1">{t("ReturnLoanModal.additionalNotes")}</label>
            <textarea
              rows={2}
              value={returnNote}
              onChange={(e) => setReturnNote(e.target.value)}
              placeholder={t("ReturnLoanModal.notesOnCompletingTheReturn")}
              className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-hairline-cool">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-hairline rounded-sm text-xs font-medium hover:bg-canvas-soft text-ink cursor-pointer"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-primary hover:bg-primary-deep text-on-primary rounded-sm text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            >{t("ReturnLoanModal.confirmReturn")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
