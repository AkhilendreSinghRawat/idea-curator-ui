import { type ReactNode } from "react";

interface TabsProps {
  children: ReactNode;
  className?: string;
}

export function Tabs({ children, className = "" }: TabsProps) {
  return (
    <div
      className={`flex gap-2 border-b border-zinc-200 dark:border-zinc-800 ${className}`}
    >
      {children}
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function TabButton({ active, onClick, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
        active
          ? "border-violet-500 text-violet-600 dark:text-violet-400"
          : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
      }`}
    >
      {children}
    </button>
  );
}

interface TabPillsProps {
  children: ReactNode;
  className?: string;
}

export function TabPills({ children, className = "" }: TabPillsProps) {
  return (
    <div className={`flex gap-2 overflow-x-auto pb-2 ${className}`}>
      {children}
    </div>
  );
}

interface TabPillProps {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function TabPill({ active, onClick, children }: TabPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
        active
          ? "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300"
          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      }`}
    >
      {children}
    </button>
  );
}
