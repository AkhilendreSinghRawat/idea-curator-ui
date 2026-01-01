import { type ReactNode } from "react";

type BadgeVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "error"
  | "info"
  | "gemini"
  | "openrouter";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  primary: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
  success: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
  error: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  info: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  gemini: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  openrouter: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
};

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const statusVariants: Record<string, BadgeVariant> = {
    created: "default",
    pending: "default",
    generating: "info",
    generated: "success",
    reviewing: "warning",
    reviewed: "success",
    ready: "success",
    completed: "primary",
    failed: "error",
    skipped: "default",
  };

  return (
    <Badge variant={statusVariants[status] || "default"} className="px-3 py-1 rounded-full">
      {status}
    </Badge>
  );
}

export function ProviderBadge({ provider }: { provider: "gemini" | "openrouter" }) {
  return (
    <Badge variant={provider}>
      {provider === "gemini" ? "Gemini" : "OpenRouter"}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const priorityVariants: Record<string, BadgeVariant> = {
    "must-have": "success",
    "nice-to-have": "warning",
    future: "default",
  };

  return <Badge variant={priorityVariants[priority] || "default"}>{priority}</Badge>;
}
