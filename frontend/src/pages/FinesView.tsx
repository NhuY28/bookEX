import { t, useLocale, getLocale } from "../locales";
import React, { useEffect, useState } from "react";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  Coins,
  CheckCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export const FinesView: React.FC = () => {
  useLocale();
  const { fines, finesPagination, fetchFines, payFine } = useLibraryStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    fetchFines(isAdmin ? undefined : user?.id, statusFilter, page);
  }, [statusFilter, page, user, isAdmin, fetchFines]);

  const handlePay = async (fineId: string) => {
    if (window.confirm(t("FinesView.confirmThatTheReaderHasPaidThisFine"))) {
      await payFine(fineId);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">{t("FinesView.finesViolations")}</h2>
          <p className="text-xs text-ink-mute">
            {isAdmin
              ? t("FinesView.trackCompensationForDamageOverdueLoansAndPayments")
              : t("FinesView.yourLibraryFines")}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-hairline text-xs">
        {[
          { label: t("FinesView.all"), value: "" },
          { label: t("FinesView.unpaidUNPAID"), value: "UNPAID" },
          { label: t("FinesView.paidPAID"), value: "PAID" },
        ].map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-sm transition-colors cursor-pointer font-medium whitespace-nowrap ${
              statusFilter === tab.value
                ? "bg-ink text-white"
                : "text-ink-mute hover:bg-canvas-soft hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Fines Table */}
      {fines.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-hairline rounded-sm bg-canvas-soft">
          <Coins className="w-10 h-10 text-ink-mute mx-auto mb-3 opacity-40" />
          <h4 className="text-sm font-semibold text-ink">{t("FinesView.noFines")}</h4>
          <p className="text-xs text-ink-mute mt-1">{t("FinesView.noOutstandingViolationsRequiringPayment")}</p>
        </div>
      ) : (
        <div className="bg-canvas border border-hairline rounded-sm overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-ink">
              <thead className="bg-canvas-soft border-b border-hairline text-ink-mute font-medium text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">{t("FinesView.reader")}</th>
                  <th className="px-4 py-3">{t("FinesView.relatedBooks")}</th>
                  <th className="px-4 py-3">{t("ReturnLoanModal.fineReason")}</th>
                  <th className="px-4 py-3">{t("FinesView.fineAmount")}</th>
                  <th className="px-4 py-3">{t("FinesView.status")}</th>
                  <th className="px-4 py-3">{t("FinesView.date")}</th>
                  {isAdmin && (
                    <th className="px-4 py-3 text-right">{t("FinesView.actions")}</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline-cool">
                {fines.map((f) => (
                  <tr
                    key={f.id}
                    className="hover:bg-canvas-soft/60 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">
                        {f.user?.fullName}
                      </div>
                      <div className="text-[11px] text-ink-mute">
                        {f.user?.email}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {f.borrowDetail?.book?.title || t("FinesView.borrowedBook")}
                    </td>
                    <td className="px-4 py-3 text-[11px]">
                      <span className="px-1.5 py-0.5 rounded-xs bg-canvas-soft border border-hairline text-ink-mute font-semibold">
                        {f.reason}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-xs text-accent-tomato">
                      {Number(f.amount).toLocaleString(getLocale())}{t("DashboardView.vnd")}</td>
                    <td className="px-4 py-3">
                      {f.status === "PAID" ? (
                        <span className="px-2 py-0.5 rounded-xs bg-primary/20 text-primary-deep font-semibold text-[11px] flex items-center gap-1 w-fit border border-primary/40">
                          <CheckCircle className="w-3 h-3" />{t("FinesView.paid")}</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-xs bg-accent-tomato/20 text-accent-tomato font-bold text-[11px] flex items-center gap-1 w-fit border border-accent-tomato/40">
                          <Clock className="w-3 h-3" />{t("FinesView.unpaid")}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-mute">
                      {new Date(f.createdAt).toLocaleDateString(getLocale())}
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-3 text-right">
                        {f.status === "UNPAID" && (
                          <button
                            onClick={() => handlePay(f.id)}
                            className="px-2.5 py-1 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-xs text-[11px] transition-colors cursor-pointer"
                          >{t("FinesView.confirmPayment")}</button>
                        )}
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
      {finesPagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs text-ink-mute">
          <span>
            {t("common.page", { current: finesPagination.page, total: finesPagination.totalPages })}{t("BooksView.total2")}{" "}
            {finesPagination.total}{t("FinesView.records")}</span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={finesPagination.page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={finesPagination.page >= finesPagination.totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
