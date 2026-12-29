import { t, useLocale } from "../locales";
import { Logo } from "./Logo";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  LayoutDashboard,
  BookCopy,
  Receipt,
  Tags,
  Users,
  Coins,
  UserCheck,
  X,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  useLocale();
  const location = useLocation();
  const {
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
  } = useLibraryStore();
  const { user } = useAuthStore();

  const isAdmin = user?.role === "ADMIN";

  const navItems: Array<{
    path: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
    badge?: string;
  }> = [
    {
      path: "/dashboard",
      label: t("Sidebar.overview"),
      icon: LayoutDashboard,
    },
    {
      path: "/books",
      label: t("Sidebar.bookCatalog"),
      icon: BookCopy,
    },
    {
      path: "/loans",
      label: isAdmin ? t("Sidebar.loansReturns") : t("Sidebar.loanHistory"),
      icon: Receipt,
    },
    {
      path: "/categories",
      label: t("Sidebar.categoriesPublishers"),
      icon: Tags,
    },
    {
      path: "/fines",
      label: t("Sidebar.fines"),
      icon: Coins,
    },
    {
      path: "/users",
      label: t("Sidebar.manageReaders"),
      icon: Users,
      adminOnly: true,
      badge: "Admin",
    },
    {
      path: "/profile",
      label: t("Sidebar.account"),
      icon: UserCheck,
    },
  ];

  const renderNavContent = () => (
    <>
      <div className="space-y-1">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-ink-mute uppercase tracking-wider">{t("Sidebar.librarySystem")}</div>
        {navItems.map((item) => {
          if (item.adminOnly && !isAdmin) return null;
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path !== "/dashboard" &&
              location.pathname.startsWith(item.path + "/"));

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileSidebarOpen(false)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-sm text-[13px] font-medium transition-all cursor-pointer ${
                isActive
                  ? "bg-canvas-night text-white font-semibold shadow-xs"
                  : "text-ink hover:bg-canvas-soft hover:text-ink"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-primary" : "text-ink-mute"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded-xs bg-primary/20 text-primary-deep border border-primary/30">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Account info card */}
      {user && (
        <div className="p-3 border border-hairline-cool rounded-sm bg-canvas-soft text-xs space-y-1.5 mt-auto">
          <div className="flex items-center gap-1.5 text-ink-mute font-medium">
            <span className="w-2 h-2 rounded-full bg-primary inline-block" />
            <span className="text-[11px]">{t("Sidebar.statusActive")}</span>
          </div>
          <p className="font-semibold text-ink truncate">{user.fullName}</p>
          <div className="flex items-center justify-between text-[11px] text-ink-mute">
            <span>{t("Sidebar.role")}</span>
            <span
              className={`font-medium ${
                isAdmin ? "text-primary-deep font-bold" : "text-ink"
              }`}
            >
              {t(isAdmin ? "common.admin" : "common.reader")}
            </span>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 border-r border-hairline bg-canvas sticky top-14 self-start h-[calc(100vh-3.5rem)] overflow-y-auto p-3 flex-col justify-between gap-6">
        {renderNavContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 md:hidden animate-in fade-in duration-200"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
          <aside className="fixed top-0 bottom-0 left-0 w-64 bg-canvas z-50 p-4 border-r border-hairline flex flex-col justify-between shadow-2xl md:hidden animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-hairline mb-3">
              <div className="flex items-center gap-2">
                <Logo size={28} />
                <span className="font-bold text-sm text-ink">{t("Logo.digitalLibrary")}</span>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1 rounded-xs border border-hairline hover:bg-canvas-soft text-ink-mute hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderNavContent()}
          </aside>
        </>
      )}
    </>
  );
};
