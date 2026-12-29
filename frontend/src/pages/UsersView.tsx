import { t, useLocale, getLocale } from "../locales";
import React, { useEffect, useState } from "react";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import { Search, Lock, Unlock, ChevronLeft, ChevronRight } from "lucide-react";
import type { Role, UserStatus } from "../types";

export const UsersView: React.FC = () => {
  useLocale();
  const {
    users,
    usersPagination,
    fetchUsers,
    updateUserStatus,
    updateUserRole,
  } = useLibraryStore();
  const { user: currentUser } = useAuthStore();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchUsers(search, roleFilter, statusFilter, page);
  }, [search, roleFilter, statusFilter, page, fetchUsers]);

  const handleToggleStatus = async (userId: string, currentStatus: UserStatus) => {
    const nextStatus: UserStatus = currentStatus === "ACTIVE" ? "LOCKED" : "ACTIVE";
    const confirmMsg =
      nextStatus === "LOCKED"
        ? t("UsersView.areYouSureYouWantToLOCKThisAccount")
        : t("UsersView.unlockThisAccount");

    if (window.confirm(confirmMsg)) {
      await updateUserStatus(userId, nextStatus);
    }
  };

  const handleToggleRole = async (userId: string, currentRole: Role) => {
    const nextRole: Role = currentRole === "ADMIN" ? "USER" : "ADMIN";
    const confirmMsg = t("UsersView.areYouSureYouWantToChangeThisUser", { value0: nextRole });

    if (window.confirm(confirmMsg)) {
      await updateUserRole(userId, nextRole);
    }
  };

  if (currentUser?.role !== "ADMIN") {
    return (
      <div className="p-12 text-center border border-dashed border-hairline rounded-sm bg-canvas-soft">
        <h4 className="text-sm font-semibold text-ink">{t("UsersView.accessDenied")}</h4>
        <p className="text-xs text-ink-mute mt-1">{t("UsersView.thisFeatureIsOnlyAvailableToAdministrators")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">{t("UsersView.accountsReaders")}</h2>
          <p className="text-xs text-ink-mute">{t("BooksView.total")}{usersPagination.total}{t("UsersView.accountsInTheSystem")}</p>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="p-3 bg-canvas border border-hairline rounded-sm grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-ink-mute-2 absolute left-2.5 top-2.5" />
          <input
            type="text"
            placeholder={t("UsersView.searchByNameEmailPhone")}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="w-full px-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
        >
          <option value="">{t("UsersView.allRoles")}</option>
          <option value="USER">{t("UsersView.readerUSER")}</option>
          <option value="ADMIN">{t("UsersView.librarianAdminADMIN")}</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full px-2.5 py-1.5 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
        >
          <option value="">{t("UsersView.allStatuses")}</option>
          <option value="ACTIVE">{t("UsersView.activeACTIVE")}</option>
          <option value="LOCKED">{t("UsersView.lockedLOCKED")}</option>
        </select>
      </div>

      {/* Users table */}
      <div className="bg-canvas border border-hairline rounded-sm overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-ink">
            <thead className="bg-canvas-soft border-b border-hairline text-ink-mute font-medium text-[11px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">{t("ProfileView.fullName")}</th>
                <th className="px-4 py-3">{t("UsersView.contact")}</th>
                <th className="px-4 py-3">{t("UsersView.role")}</th>
                <th className="px-4 py-3">{t("FinesView.status")}</th>
                <th className="px-4 py-3">{t("UsersView.joined")}</th>
                <th className="px-4 py-3 text-right">{t("UsersView.actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline-cool">
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr
                    key={u.id}
                    className="hover:bg-canvas-soft/60 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium text-ink">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/20 text-primary-deep flex items-center justify-center font-bold text-[10px]">
                          {u.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div>{u.fullName}</div>
                          {isSelf && (
                            <span className="text-[10px] text-primary-deep font-semibold">{t("UsersView.you")}</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-ink">{u.email}</div>
                      <div className="text-[11px] text-ink-mute">
                        {u.phone || "---"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase tracking-wider ${
                          u.role === "ADMIN"
                            ? "bg-primary/20 text-primary-deep border border-primary/40"
                            : "bg-canvas-soft text-ink-mute border border-hairline"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-xs text-[11px] font-semibold ${
                          u.status === "ACTIVE"
                            ? "bg-primary/15 text-primary-deep"
                            : "bg-accent-tomato/15 text-accent-tomato"
                        }`}
                      >
                        {u.status === "ACTIVE" ? t("UsersView.active") : t("UsersView.locked")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-ink-mute">
                      {new Date(u.createdAt).toLocaleDateString(getLocale())}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Toggle Role */}
                        <button
                          disabled={isSelf}
                          onClick={() => handleToggleRole(u.id, u.role)}
                          className="px-2 py-1 rounded-xs border border-hairline hover:bg-canvas-soft text-[11px] font-medium transition-colors disabled:opacity-40 cursor-pointer text-ink"
                          title={t("UsersView.changeRole")}
                        >
                          {u.role === "ADMIN" ? t("UsersView.changeToUSER") : t("UsersView.changeToADMIN")}
                        </button>

                        {/* Toggle Status */}
                        <button
                          disabled={isSelf}
                          onClick={() => handleToggleStatus(u.id, u.status)}
                          className={`px-2 py-1 rounded-xs border text-[11px] font-medium transition-colors disabled:opacity-40 cursor-pointer ${
                            u.status === "ACTIVE"
                              ? "border-accent-tomato/40 text-accent-tomato hover:bg-accent-tomato/10"
                              : "border-primary/40 text-primary-deep hover:bg-primary/10"
                          }`}
                        >
                          {u.status === "ACTIVE" ? (
                            <span className="flex items-center gap-1">
                              <Lock className="w-3 h-3" />{t("UsersView.lock")}</span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Unlock className="w-3 h-3" />{t("UsersView.unlock")}</span>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {usersPagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs text-ink-mute">
          <span>
            {t("common.page", { current: usersPagination.page, total: usersPagination.totalPages })}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={usersPagination.page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 border border-hairline rounded-sm hover:bg-canvas-soft disabled:opacity-40 cursor-pointer text-ink"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              disabled={usersPagination.page >= usersPagination.totalPages}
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
