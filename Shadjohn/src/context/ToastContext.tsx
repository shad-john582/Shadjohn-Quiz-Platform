import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (
    title: string,
    options?: { description?: string; variant?: ToastVariant; durationMs?: number }
  ) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconColor: string; bg: string }
> = {
  success: {
    border: "border-emerald-200 dark:border-emerald-800/70",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-white dark:bg-slate-900",
  },
  error: {
    border: "border-red-200 dark:border-red-800/70",
    iconColor: "text-red-600 dark:text-red-400",
    bg: "bg-white dark:bg-slate-900",
  },
  warning: {
    border: "border-amber-200 dark:border-amber-800/70",
    iconColor: "text-amber-600 dark:text-amber-400",
    bg: "bg-white dark:bg-slate-900",
  },
  info: {
    border: "border-blue-200 dark:border-blue-800/70",
    iconColor: "text-blue-600 dark:text-blue-400",
    bg: "bg-white dark:bg-slate-900",
  },
};

const renderIcon = (variant: ToastVariant) => {
  switch (variant) {
    case "success":
      return <CheckCircle2 size={20} />;
    case "error":
      return <XCircle size={20} />;
    case "warning":
      return <AlertTriangle size={20} />;
    default:
      return <Info size={20} />;
  }
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      title: string,
      options?: {
        description?: string;
        variant?: ToastVariant;
        durationMs?: number;
      }
    ) => {
      const id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      const variant = options?.variant ?? "info";
      const durationMs = options?.durationMs ?? 4200;

      setToasts((prev) => [
        ...prev.slice(-3),
        { id, title, description: options?.description, variant },
      ]);

      if (durationMs > 0) {
        window.setTimeout(() => {
          setToasts((prev) => prev.filter((item) => item.id !== id));
        }, durationMs);
      }
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 z-[9999] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg transition-all duration-200 ${style.border} ${style.bg}`}
            >
              <span className={`mt-0.5 shrink-0 ${style.iconColor}`}>
                {renderIcon(toast.variant)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toast.id)}
                className="shrink-0 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
};
