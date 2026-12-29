import { t, useLocale } from "../locales";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useLibraryStore } from "../store/libraryStore";
import { X, Lock, Mail, User, Phone, MapPin, ArrowRight } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "login" | "register";
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = "login",
}) => {
  if (!isOpen) return null;

  return (
    <AuthModalContent
      key={defaultTab}
      onClose={onClose}
      defaultTab={defaultTab}
    />
  );
};

const AuthModalContent: React.FC<{
  onClose: () => void;
  defaultTab: "login" | "register";
}> = ({ onClose, defaultTab }) => {
  useLocale();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"login" | "register">(defaultTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState("");

  const { login, register, isLoading } = useAuthStore();
  const { addToast } = useLibraryStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      if (tab === "login") {
        await login(email, password);
        addToast(t("AuthModal.signedInSuccessfully"), "success");
        onClose();
        navigate("/dashboard");
      } else {
        await register({
          fullName,
          email,
          password,
          phone: phone || undefined,
          address: address || undefined,
        });
        addToast(t("AuthModal.accountCreatedSuccessfully"), "success");
        onClose();
        navigate("/dashboard");
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : t("AuthModal.anErrorOccurred"),
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-md rounded-lg shadow-2xl overflow-hidden text-ink">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-cool bg-canvas-soft">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            <h3 className="font-medium text-base text-ink">
              {tab === "login" ? t("AuthModal.signInToTheLibrary") : t("AuthModal.memberRegistration")}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-ink-mute hover:text-ink transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-hairline-cool">
          <button
            type="button"
            onClick={() => {
              setTab("login");
              setFormError("");
            }}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
              tab === "login"
                ? "border-primary text-ink font-semibold"
                : "border-transparent text-ink-mute hover:text-ink"
            }`}
          >{t("AuthModal.signIn")}</button>
          <button
            type="button"
            onClick={() => {
              setTab("register");
              setFormError("");
            }}
            className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
              tab === "register"
                ? "border-primary text-ink font-semibold"
                : "border-transparent text-ink-mute hover:text-ink"
            }`}
          >{t("AuthModal.createANewAccount")}</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 bg-accent-tomato/10 border border-accent-tomato/30 text-accent-tomato rounded-sm text-xs font-medium">
              {formError}
            </div>
          )}

          {tab === "register" && (
            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1.5">{t("AuthModal.fullName")}</label>
              <div className="relative">
                <User className="w-4 h-4 text-ink-mute-2 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  placeholder={t("AuthModal.johnSmith")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-hairline rounded-sm focus:outline-none focus:border-primary transition-colors bg-canvas"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1.5">{t("AuthModal.emailAddress")}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-ink-mute-2 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                placeholder="reader@library.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-hairline rounded-sm focus:outline-none focus:border-primary transition-colors bg-canvas"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-mute mb-1.5">{t("AuthModal.password")}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-ink-mute-2 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                placeholder={t("AuthModal.atLeast6Characters")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-hairline rounded-sm focus:outline-none focus:border-primary transition-colors bg-canvas"
              />
            </div>
          </div>

          {tab === "register" && (
            <>
              <div>
                <label className="block text-xs font-medium text-ink-mute mb-1.5">{t("AuthModal.phoneNumber")}</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-ink-mute-2 absolute left-3 top-2.5" />
                  <input
                    type="tel"
                    placeholder="0987654321"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-hairline rounded-sm focus:outline-none focus:border-primary transition-colors bg-canvas"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-mute mb-1.5">{t("AuthModal.address")}</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-ink-mute-2 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder={t("AuthModal.daNangVietnam")}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-hairline rounded-sm focus:outline-none focus:border-primary transition-colors bg-canvas"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-2.5 px-4 bg-primary hover:bg-primary-deep text-on-primary font-medium text-sm rounded-sm transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{tab === "login" ? t("AuthModal.signIn") : t("AuthModal.createAccount")}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="px-6 py-3 bg-canvas-soft border-t border-hairline-cool text-center text-xs text-ink-mute">
          {tab === "login" ? (
            <>{t("AuthModal.donTHaveAnAccount")}{" "}
              <button
                type="button"
                onClick={() => setTab("register")}
                className="text-primary-deep font-medium hover:underline ml-1"
              >{t("AuthModal.signUpNow")}</button>
            </>
          ) : (
            <>{t("AuthModal.alreadyHaveAnAccount")}{" "}
              <button
                type="button"
                onClick={() => setTab("login")}
                className="text-primary-deep font-medium hover:underline ml-1"
              >{t("AuthModal.signIn")}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
