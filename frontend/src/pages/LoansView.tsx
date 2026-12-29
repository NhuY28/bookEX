import { t, useLocale, getLocale } from "../locales";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { BorrowRecord, BorrowStatus } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  Receipt,
  CheckCircle,
  XCircle,
  RotateCcw,
  Clock,
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ReturnLoanModal } from "../components/ReturnLoanModal";

export const LoansView: React.FC = () => {
  useLocale();
  const { loans, loansPagination, fetchLoans, updateLoanStatus } =
    useLibraryStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [selectedLoanForReturn, setSelectedLoanForReturn] =
    useState<BorrowRecord | null>(null);

  useEffect(() => {
    fetchLoans(isAdmin ? undefined : user?.id, statusFilter, page);
  }, [statusFilter, page, user, isAdmin, fetchLoans]);

  const handleApprove = async (loanId: string) => {
    if (window.confirm(t("LoansView.approveThisLoanRequest"))) {
      await updateLoanStatus(loanId, "BORROWING");
    }
  };

  const handleReject = async (loanId: string) => {
    if (window.confirm(t("LoansView.rejectThisLoanRequest"))) {
      await updateLoanStatus(loanId, "REJECTED");
    }
  };

  const handleOpenReturn = (loan: BorrowRecord) => {
    setSelectedLoanForReturn(loan);
    setReturnModalOpen(true);
  };

  const getStatusBadge = (status: BorrowStatus) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-accent-yellow/20 text-ink font-semibold text-[11px] flex items-center gap-1 border border-accent-yellow/40">
            <Clock className="w-3 h-3" />{t("LoansView.pending")}</span>
        );
      case "APPROVED":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-primary-soft/20 text-primary-deep font-semibold text-[11px] flex items-center gap-1 border border-primary-soft/40">
            <CheckCircle className="w-3 h-3" />{t("LoansView.approved")}</span>
        );
      case "BORROWING":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-primary/20 text-primary-deep font-semibold text-[11px] flex items-center gap-1 border border-primary/40">
            <BookOpen className="w-3 h-3" />{t("LoansView.onLoan")}</span>
        );
      case "RETURNED":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-canvas-soft text-ink-mute font-medium text-[11px] border border-hairline">{t("LoansView.returned")}</span>
        );
      case "REJECTED":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-accent-tomato/15 text-accent-tomato font-semibold text-[11px] flex items-center gap-1 border border-accent-tomato/30">
            <XCircle className="w-3 h-3" />{t("LoansView.rejected")}</span>
        );
      case "OVERDUE":
        return (
          <span className="px-2 py-0.5 rounded-xs bg-accent-tomato/20 text-accent-tomato font-bold text-[11px] flex items-center gap-1 border border-accent-tomato/50">
            <AlertCircle className="w-3 h-3" />{t("LoansView.overdue")}</span>
        );
      default:
        return <span>{status}</span>;
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">
            {isAdmin ? t("LoansView.manageLoansReturns") : t("Navbar.loanHistory")}
          </h2>
          <p className="text-xs text-ink-mute">
            {isAdmin
              ? t("LoansView.approveRequestsCheckDueDatesAndCompleteBookReturns")
              : t("LoansView.booksYouHaveRequestedToBorrowFromTheLibrary")}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-hairline text-xs">
        {[
          { label: t("FinesView.all"), value: "" },
          { label: t("LoansView.pending"), value: "PENDING" },
          { label: t("LoansView.onLoan"), value: "BORROWING" },
          { label: t("LoansView.overdue"), value: "OVERDUE" },
          { label: t("LoansView.completed"), value: "RETURNED" },
          { label: t("LoansView.rejected2"), value: "REJECTED" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-sm transition-colors whitespace-nowrap cursor-pointer font-medium ${
              statusFilter === tab.value
                ? "bg-ink text-white"
                : "text-ink-mute hover:bg-canvas-soft hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loans Table */}
      {loans.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-hairline rounded-sm bg-canvas-soft">
          <Receipt className="w-10 h-10 text-ink-mute mx-auto mb-3 opacity-40" />
          <h4 className="text-sm font-semibold text-ink">{t("LoansView.noLoansFound")}</h4>
          <p className="text-xs text-ink-mute mt-1">{t("LoansView.noLoansMatchTheCurrentFilters")}</p>
        </div>
      ) : (
        <div className="bg-canvas border border-hairline rounded-sm overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-ink">
              <thead className="bg-canvas-soft border-b border-hairline text-ink-mute font-medium text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">{t("LoansView.loanID")}</th>
                  <th className="px-4 py-3">{t("LoansView.borrower")}</th>
                  <th className="px-4 py-3">{t("LoansView.books")}</th>
                  <th className="px-4 py-3">{t("LoansView.requestDate")}</th>
                  <th className="px-4 py-3">{t("LoansView.dueDate")}</th>
                  <th className="px-4 py-3">{t("FinesView.status")}</th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-right">{t("FinesView.actions")}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-cool">
                {loans.map((loan) => (
                  <tr
                    key={loan.id}
                    className="hover:bg-canvas-soft/60 transition-colors"
                  >
                    <td className="px-4 py-3 text-[11px] text-ink-mute">
                      #{loan.id.substring(0, 8)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">
                        {loan.user?.fullName}
                      </div>
                      <div className="text-[11px] text-ink-mute">
                        {loan.user?.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        {loan.details.map((d) => (
                          <div key={d.id} className="flex items-center gap-1.5">
                            <Link
                              to={`/books/${d.book.id}`}
                              className="font-medium text-ink hover:text-primary-deep hover:underline transition-colors"
                              title={t("DashboardView.viewBookDetails")}
                            >
                              {d.book.title}
                            </Link>
                            <span className="text-[10px] text-ink-mute">
                              ({t("common.quantity")}: {d.quantity})
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-mute">
                      {new Date(loan.requestDate).toLocaleDateString(getLocale())}
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      {loan.dueDate ? (
                        <span
                          className={
                            new Date() > new Date(loan.dueDate) &&
                            loan.status === "BORROWING"
                              ? "text-accent-tomato font-bold"
                              : "text-ink"
                          }
                        >
                          {new Date(loan.dueDate).toLocaleDateString(getLocale())}
                        </span>
                      ) : (
                        "---"
                      )}
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(loan.status)}</td>

                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {loan.status === "PENDING" && (
                            <>
                              <button
                                onClick={() => handleApprove(loan.id)}
                                className="px-2.5 py-1 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-xs text-[11px] transition-colors cursor-pointer"
                              >{t("LoansView.approveLoan")}</button>
                              <button
                                onClick={() => handleReject(loan.id)}
                                className="px-2.5 py-1 bg-canvas border border-accent-tomato/40 text-accent-tomato hover:bg-accent-tomato/10 rounded-xs text-[11px] transition-colors cursor-pointer"
                              >{t("LoansView.rejected")}</button>
                            </>
                          )}

                          {(loan.status === "BORROWING" ||
                            loan.status === "OVERDUE") && (
                            <button
                              onClick={() => handleOpenReturn(loan)}
                              className="px-2.5 py-1 bg-ink text-white hover:bg-ink-secondary font-medium rounded-xs text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3 text-primary" />
                              <span>{t("LoansView.returnBooks")}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      {loansPagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs text-ink-mute">
          <span>
            {t("common.page", { current: loansPagination.page, total: loansPagination.totalPages })}{t("BooksView.total2")}{" "}
            {loansPagination.total}{t("FinesView.records")}</span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={loansPagination.page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={loansPagination.page >= loansPagination.totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Return Modal */}
      <ReturnLoanModal
        isOpen={returnModalOpen}
        onClose={() => setReturnModalOpen(false)}
        loan={selectedLoanForReturn}
      />
    </div>
  );
};
