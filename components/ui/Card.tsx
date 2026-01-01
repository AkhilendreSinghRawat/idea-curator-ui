import { type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export function Card({
  children,
  className = "",
  selected = false,
  disabled = false,
  onClick,
}: CardProps) {
  const baseClasses = "rounded-lg border transition-all";
  const interactiveClasses = onClick ? "cursor-pointer" : "";
  const stateClasses = selected
    ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
    : disabled
    ? "border-zinc-200 dark:border-zinc-800 opacity-50 cursor-not-allowed"
    : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600";

  return (
    <div
      className={`${baseClasses} ${interactiveClasses} ${stateClasses} ${className}`}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`px-4 py-3 border-b border-zinc-200 dark:border-zinc-700 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`p-4 ${className}`}>{children}</div>;
}
