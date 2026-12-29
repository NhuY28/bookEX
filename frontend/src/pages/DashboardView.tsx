import { t, translateBorrowStatus, useLocale, getLocale } from "../locales";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  BookCopy,
  Receipt,
  AlertTriangle,
  Coins,
  TrendingUp,
  Clock,
  ArrowRight,
  BookOpen,
} from "lucide-react";

export const DashboardView: React.FC = () => {
  useLocale();
  const navigate = useNavigate();
  const { dashboardStats, fetchDashboardStats } =
    useLibraryStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  const stats = dashboardStats || {
    books: { totalTitles: 0, totalCopies: 0, availableCopies: 0 },
    users: { total: 0 },
    loans: { pending: 0, borrowing: 0, overdue: 0 },
    fines: { unpaidCount: 0, unpaidAmount: 0 },
    popularBooks: [],
    recentLoans: [],
  };

  return (
    <div className="space-y-5 animate-in fade-in">
      {/* Welcome banner with Supabase gradient feel */}
      <div className="p-5 sm:p-8 rounded-lg bg-canvas-night border border-hairline-dark text-white relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs uppercase tracking-wider font-semibold text-primary">{t("DashboardView.digitalLibraryPortal")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-2">{t("DashboardView.hello")}{user ? user.fullName : t("DashboardView.reader")}!
          </h1>
          <p className="text-sm text-ink-mute-2 leading-relaxed">{t("DashboardView.manageLibraryResourcesBrowseTheCatalogRequestLoansOnline")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              onClick={() => navigate("/books")}
              className="px-3.5 py-1.5 bg-primary hover:bg-primary-deep text-on-primary font-medium text-xs rounded-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t("DashboardView.browseTheCatalog")}</span>
            </button>
            <button
              onClick={() => navigate("/loans")}
              className="px-3.5 py-1.5 bg-canvas-night-soft hover:bg-hairline-dark border border-hairline-dark text-white text-xs font-medium rounded-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 text-primary" />
              <span>{t("DashboardView.myLoans")}</span>
            </button>
          </div>
        </div>

        {/* Decorative background grid */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-primary/10 to-transparent pointer-events-none" />
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Books */}
        <div className="p-4 sm:p-5 bg-canvas border border-hairline rounded-md space-y-2">
          <div className="flex items-center justify-between text-ink-mute text-xs">
            <span>{t("DashboardView.totalTitles")}</span>
            <span className="w-8 h-8 rounded-md bg-canvas-soft border border-hairline-cool flex items-center justify-center"><BookCopy className="w-4 h-4 text-primary" /></span>
          </div>
          <div className="text-2xl font-bold text-ink">
            {stats.books.totalTitles}
          </div>
          <p className="text-[11px] text-ink-mute">
            {stats.books.availableCopies} / {stats.books.totalCopies}{t("DashboardView.copiesAvailable")}</p>
        </div>

        {/* Borrowing */}
        <div className="p-4 sm:p-5 bg-canvas border border-hairline rounded-md space-y-2">
          <div className="flex items-center justify-between text-ink-mute text-xs">
            <span>{t("DashboardView.onLoan")}</span>
            <span className="w-8 h-8 rounded-md bg-canvas-soft border border-hairline-cool flex items-center justify-center"><Receipt className="w-4 h-4 text-primary-deep" /></span>
          </div>
          <div className="text-2xl font-bold text-ink">
            {stats.loans.borrowing}
          </div>
          <p className="text-[11px] text-ink-mute">
            {stats.loans.pending}{t("DashboardView.requestsAwaitingApproval")}</p>
        </div>

        {/* Overdue */}
        <div className="p-4 sm:p-5 bg-canvas border border-hairline rounded-md space-y-2">
          <div className="flex items-center justify-between text-ink-mute text-xs">
            <span>{t("DashboardView.overdue")}</span>
            <span className="w-8 h-8 rounded-md bg-canvas-soft border border-hairline-cool flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-accent-tomato" /></span>
          </div>
          <div className="text-2xl font-bold text-accent-tomato">
            {stats.loans.overdue}
          </div>
          <p className="text-[11px] text-ink-mute">{t("DashboardView.readersNeedAReminder")}</p>
        </div>

        {/* Unpaid fines */}
        <div className="p-4 sm:p-5 bg-canvas border border-hairline rounded-md space-y-2">
          <div className="flex items-center justify-between text-ink-mute text-xs">
            <span>{t("DashboardView.unpaidFines")}</span>
            <span className="w-8 h-8 rounded-md bg-canvas-soft border border-hairline-cool flex items-center justify-center"><Coins className="w-4 h-4 text-accent-yellow" /></span>
          </div>
          <div className="text-2xl font-bold text-ink">
            {Number(stats.fines.unpaidAmount).toLocaleString(getLocale())}{t("DashboardView.vnd")}</div>
          <p className="text-[11px] text-ink-mute">
            {stats.fines.unpaidCount}{t("DashboardView.unpaidFines2")}</p>
        </div>
      </div>

      {/* Two-Column Section: Popular Books & Recent Borrow Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
        {/* Popular Books */}
        <div className="lg:col-span-2 bg-canvas border border-hairline rounded-md p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-hairline-cool">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">{t("DashboardView.mostBorrowedBooks")}</h3>
            </div>
            <button
              onClick={() => navigate("/books")}
              className="text-xs text-primary-deep hover:underline font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>{t("DashboardView.viewAll")}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {stats.popularBooks && stats.popularBooks.length > 0 ? (
              stats.popularBooks.map((b, idx) => (
                <div
                  key={b.id || idx}
                  onClick={() => b.id && navigate(`/books/${b.id}`)}
                  className="flex items-center justify-between p-2.5 rounded-sm bg-canvas-soft border border-hairline-cool text-xs cursor-pointer hover:bg-canvas hover:border-ink transition-all"
                  title={t("DashboardView.viewBookDetails")}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-ink text-white text-[10px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink line-clamp-1">
                        {b.title}
                      </p>
                      <span className="text-[10px] text-ink-mute">{t("DashboardView.id")}{b.id ? b.id.substring(0, 8) : "N/A"}
                      </span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-xs bg-primary/15 text-primary-deep font-bold text-[11px]">
                    {b.borrowedCount}{t("DashboardView.loans")}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-mute italic p-3 text-center">{t("DashboardView.noBorrowingDataYet")}</p>
            )}
          </div>
        </div>

        {/* Recent Loan Activity */}
        <div className="lg:col-span-3 bg-canvas border border-hairline rounded-md p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-hairline-cool">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink">{t("DashboardView.recentLoans")}</h3>
            </div>
            <button
              onClick={() => navigate("/loans")}
              className="text-xs text-primary-deep hover:underline font-medium flex items-center gap-1 cursor-pointer"
            >
              <span>{t("DashboardView.loanDetails")}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {stats.recentLoans && stats.recentLoans.length > 0 ? (
              stats.recentLoans.map((l) => (
                <div
                  key={l.id}
                  className="p-2.5 rounded-sm bg-canvas-soft border border-hairline-cool text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">
                      {l.user?.fullName}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-xs font-bold uppercase ${
                        l.status === "BORROWING"
                          ? "bg-primary/20 text-primary-deep"
                          : l.status === "PENDING"
                            ? "bg-accent-yellow/20 text-ink"
                            : l.status === "RETURNED"
                              ? "bg-hairline-cool text-ink-mute"
                              : "bg-accent-tomato/20 text-accent-tomato"
                      }`}
                    >
                      {translateBorrowStatus(l.status)}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-mute truncate">
                    {l.details && l.details.length > 0
                      ? l.details.map((d) => d.book.title).join(", ")
                      : t("DashboardView.books")}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-ink-mute italic p-3 text-center">{t("DashboardView.noLoansYet")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
