interface CheckboxProps {
  checked: boolean;
  onChange?: () => void;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({ checked, onChange, disabled = false, className = "" }: CheckboxProps) {
  return (
    <span
      onClick={disabled ? undefined : onChange}
      className={`
        w-4 h-4 rounded border flex items-center justify-center transition-colors
        ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}
        ${checked
          ? "bg-violet-500 border-violet-500"
          : "border-zinc-300 dark:border-zinc-600 hover:border-zinc-400 dark:hover:border-zinc-500"
        }
        ${className}
      `}
    >
      {checked && (
        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
          <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
        </svg>
      )}
    </span>
  );
}
