interface ErrorMessageProps {
  message: string;
  className?: string;
}

export function ErrorMessage({ message, className = "" }: ErrorMessageProps) {
  return (
    <div
      className={`p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 ${className}`}
    >
      <p className="text-sm text-red-700 dark:text-red-400">{message}</p>
    </div>
  );
}

export function WarningMessage({ message, className = "" }: ErrorMessageProps) {
  return (
    <div
      className={`p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 ${className}`}
    >
      <p className="text-sm text-amber-700 dark:text-amber-400">{message}</p>
    </div>
  );
}
