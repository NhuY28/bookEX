import React from "react";
import { useLibraryStore } from "../store/libraryStore";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useLibraryStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start justify-between p-3.5 rounded-md border text-sm shadow-lg transition-all animate-in slide-in-from-bottom-2 ${
            toast.type === "success"
              ? "bg-[#171717] text-white border-primary/40 shadow-primary/5"
              : toast.type === "error"
              ? "bg-[#171717] text-white border-accent-tomato/40"
              : "bg-[#171717] text-white border-hairline-dark"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
            )}
            {toast.type === "error" && (
              <AlertCircle className="w-4 h-4 text-accent-tomato shrink-0" />
            )}
            {toast.type === "info" && (
              <Info className="w-4 h-4 text-primary-soft shrink-0" />
            )}
            <span className="font-medium text-[13px] leading-tight">
              {toast.message}
            </span>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-ink-mute hover:text-white p-0.5 ml-2 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
