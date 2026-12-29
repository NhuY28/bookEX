import { t, useLocale } from "../locales";
import React, { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useLibraryStore } from "../store/libraryStore";
import { KeyRound, Save } from "lucide-react";

export const ProfileView: React.FC = () => {
  useLocale();
  const { user, updateProfile, changePassword, isLoading } = useAuthStore();
  const { addToast } = useLibraryStore();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!user) {
    return (
      <div className="p-12 text-center text-xs text-ink-mute">{t("ProfileView.pleaseSignInToViewYourProfile")}</div>
    );
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({
        fullName,
        phone: phone || null,
        address: address || null,
      });
      addToast(t("ProfileView.profileUpdatedSuccessfully"));
    } catch {
      // toast in store
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast(t("ProfileView.thePasswordConfirmationDoesNotMatch"), "error");
      return;
    }
    try {
      await changePassword(currentPassword, newPassword);
      addToast(t("ProfileView.passwordChangedSuccessfully"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      // toast in store
    }
  };

  return (
    <div className="max-w-3xl space-y-6 animate-in fade-in">
      <div className="pb-4 border-b border-hairline">
        <h2 className="text-xl font-bold text-ink tracking-tight">{t("ProfileView.accountProfile")}</h2>
        <p className="text-xs text-ink-mute">{t("ProfileView.manageYourPersonalDetailsAndLibraryAccountSecurity")}</p>
      </div>

      {/* Account overview card */}
      <div className="p-4 bg-canvas border border-hairline rounded-sm flex items-center gap-4 text-xs">
        <div className="w-12 h-12 rounded-full bg-primary/20 text-primary-deep flex items-center justify-center font-bold text-lg">
          {user.fullName.charAt(0).toUpperCase()}
        </div>
        <div className="space-y-0.5 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm text-ink">{user.fullName}</h3>
            <span
              className={`px-1.5 py-0.2 rounded-xs font-bold text-[10px] uppercase ${
                user.role === "ADMIN"
                  ? "bg-primary/20 text-primary-deep"
                  : "bg-canvas-soft text-ink-mute border border-hairline"
              }`}
            >
              {user.role}
            </span>
          </div>
          <p className="text-ink-mute text-[11px]">{user.email}</p>
        </div>
      </div>

      {/* Forms grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Details */}
        <div className="p-5 bg-canvas border border-hairline rounded-sm space-y-4">
          <h4 className="font-semibold text-xs text-ink uppercase tracking-wider pb-2 border-b border-hairline-cool">{t("ProfileView.personalInformation")}</h4>

          <form onSubmit={handleUpdateProfile} className="space-y-3 text-xs">
            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("ProfileView.fullName")}</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("ProfileView.emailReadOnly")}</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm bg-canvas-soft text-ink-mute cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("AuthModal.phoneNumber")}</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0987654321"
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("AuthModal.address")}</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={t("ProfileView.contactAddress")}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2 bg-primary hover:bg-primary-deep text-on-primary font-semibold rounded-sm text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t("ProfileView.saveDetails")}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Password */}
        <div className="p-5 bg-canvas border border-hairline rounded-sm space-y-4">
          <h4 className="font-semibold text-xs text-ink uppercase tracking-wider pb-2 border-b border-hairline-cool">{t("ProfileView.changePassword")}</h4>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("ProfileView.currentPassword")}</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("ProfileView.newPassword")}</label>
              <input
                type="password"
                required
                placeholder={t("AuthModal.atLeast6Characters")}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div>
              <label className="block text-ink-mute mb-1 font-medium">{t("ProfileView.confirmNewPassword")}</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2 bg-ink hover:bg-ink-secondary text-white font-semibold rounded-sm text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-primary" />
                <span>{t("ProfileView.updatePassword")}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
