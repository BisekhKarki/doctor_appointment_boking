"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

// Global toast state
let toastListeners: ((toasts: ToastMessage[]) => void)[] = [];
let currentToasts: ToastMessage[] = [];

function notify(listeners: typeof toastListeners) {
  listeners.forEach((l) => l([...currentToasts]));
}

export function toast(type: ToastType, title: string, message?: string) {
  const id = Math.random().toString(36).slice(2);
  currentToasts = [...currentToasts, { id, type, title, message }];
  notify(toastListeners);
  setTimeout(() => {
    currentToasts = currentToasts.filter((t) => t.id !== id);
    notify(toastListeners);
  }, 5000);
}

export function Toaster() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    toastListeners.push(setToasts);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== setToasts);
    };
  }, []);

  const dismiss = (id: string) => {
    currentToasts = currentToasts.filter((t) => t.id !== id);
    notify(toastListeners);
  };

  const icons = {
    success: <CheckCircle size={18} className="text-green-500" />,
    error: <XCircle size={18} className="text-red-500" />,
    info: <Info size={18} className="text-blue-500" />,
  };

  const borders = {
    success: "border-l-green-500",
    error: "border-l-red-500",
    info: "border-l-blue-500",
  };

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex bg-linearcol gap-2 max-w-sm w-full">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "bg-white rounded-xl shadow-lg border border-gray-100 border-l-4 p-4 flex items-start gap-3 animate-slide-up",
            borders[t.type]
          )}
        >
          {icons[t.type]}
          <div className="bg-linear1 min-w-0">
            <p className="text-sm font-semibold text-gray-900">{t.title}</p>
            {t.message && <p className="text-xs text-gray-500 mt-0.5">{t.message}</p>}
          </div>
          <button
            onClick={() => dismiss(t.id)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
