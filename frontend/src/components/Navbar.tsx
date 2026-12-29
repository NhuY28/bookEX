import { LanguageSwitcher } from "./LanguageSwitcher";
import { t, useLocale } from "../locales";
import { Logo } from "./Logo";
import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useLibraryStore } from "../store/libraryStore";
import {
  BookOpen,
  Search,
  User as UserIcon,
  LogOut,
  Shield,
  Menu,
} from "lucide-react";
import { AuthModal } from "./AuthModal";

export const Navbar: React.FC = () => {
  useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const {
    bookSearch,
    setBookSearch,
    addToast,
    isMobileSidebarOpen,
    setIsMobileSidebarOpen,
  } = useLibraryStore();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">(
    defaultAuthTab(),
  );
  const [menuOpen, setMenuOpen] = useState(false);

  function defaultAuthTab(): "login" | "register" {
    return "login";
  }

  const handleOpenAuth = (tab: "login" | "register") => {
    setAuthTab(tab);
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    await logout();
    addToast(t("Navbar.signedOutSuccessfully"), "info");
    setMenuOpen(false);
    navigate("/");
  };

  return (
    <>
      <header className="h-14 border-b border-hairline bg-canvas sticky top-0 z-40 px-3 sm:px-4 md:px-6 flex items-center justify-between text-ink transition-colors">
        {/* Brand & Mobile Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden p-1.5 rounded-sm border border-hairline text-ink hover:bg-canvas-soft transition-colors cursor-pointer"
              aria-label={t("Navbar.openNavigationMenu")}
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          <Link
            to="/dashboard"
            className="flex items-center gap-2 cursor-pointer group"
          >
            <Logo size={32} />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-sm tracking-tight text-ink">
                  Library
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Global Search Input */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-ink-mute-2 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={t("Navbar.searchBooksByTitleOrISBN")}
              value={bookSearch}
              onChange={(e) => {
                setBookSearch(e.target.value);
                if (location.pathname !== "/books") {
                  navigate("/books");
                }
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-canvas-soft border border-hairline rounded-sm focus:outline-none focus:border-primary focus:bg-canvas transition-colors"
            />
          </div>
        </div>

        {/* User actions */}
        <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-sm border border-hairline hover:bg-canvas-soft text-xs font-medium transition-colors cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-primary/20 text-primary-deep flex items-center justify-center text-[10px] font-bold">
                  {user.fullName.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[64px] sm:max-w-[120px] truncate text-ink">
                  {user.fullName}
                </span>
                {user.role === "ADMIN" && (
                  <span className="px-1.5 py-0.2 rounded-xs bg-primary/15 text-primary-deep text-[10px] font-bold uppercase tracking-wider flex items-center gap-0.5">
                    <Shield className="w-2.5 h-2.5" />
                    Admin
                  </span>
                )}
              </button>

              {/* Dropdown Menu */}
              {menuOpen && (
                <div className="absolute right-0 mt-1.5 w-52 bg-canvas border border-hairline rounded-md shadow-xl py-1 z-50 text-xs animate-in fade-in">
                  <div className="px-3 py-2 border-b border-hairline-cool">
                    <p className="font-medium text-ink truncate">
                      {user.fullName}
                    </p>
                    <p className="text-[11px] text-ink-mute truncate">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-left px-3 py-2 hover:bg-canvas-soft flex items-center gap-2 text-ink"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-ink-mute" />
                    <span>{t("Navbar.myProfile")}</span>
                  </Link>

                  <Link
                    to="/loans"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-left px-3 py-2 hover:bg-canvas-soft flex items-center gap-2 text-ink"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-ink-mute" />
                    <span>{t("Navbar.loanHistory")}</span>
                  </Link>

                  <div className="border-t border-hairline-cool my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 hover:bg-accent-tomato/10 text-accent-tomato flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t("Navbar.signOut")}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenAuth("login")}
                className="px-3 py-1.5 text-xs font-medium text-ink hover:text-primary-deep transition-colors cursor-pointer"
              >{t("AuthModal.signIn")}</button>
              <button
                onClick={() => handleOpenAuth("register")}
                className="px-3 py-1.5 text-xs font-medium bg-primary hover:bg-primary-deep text-on-primary rounded-sm transition-all shadow-sm cursor-pointer"
              >{t("Navbar.signUp")}</button>
            </div>
          )}
        </div>
      </header>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab={authTab}
      />
    </>
  );
};
