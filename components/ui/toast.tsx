"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

interface ToastProps {
    message: string;
    type?: "success" | "error" | "info";
    duration?: number;
    onClose?: () => void;
}

export function Toast({ message, type = "info", duration = 3000, onClose }: ToastProps) {
    React.useEffect(() => {
        const timer = setTimeout(() => {
            onClose?.();
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const bgColor = {
        success: "bg-green-600",
        error: "bg-red-600",
        info: "bg-gray-800",
    }[type];

    return (
        <div
            className={cn(
                "fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-white shadow-lg",
                bgColor
            )}
        >
            {message}
        </div>
    );
}

// Toast context for global use
interface ToastContextValue {
    showToast: (props: Omit<ToastProps, "onClose">) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toast, setToast] = React.useState<ToastProps | null>(null);

    const showToast = React.useCallback((props: Omit<ToastProps, "onClose">) => {
        setToast({ ...props, onClose: () => setToast(null) });
    }, []);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {toast && <Toast {...toast} />}
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = React.useContext(ToastContext);
    if (!context) {
        throw new Error("useToast must be used within a ToastProvider");
    }
    return context;
}
