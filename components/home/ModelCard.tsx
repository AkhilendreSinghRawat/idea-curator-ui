import type { ModelInfo, ModelId } from "@/lib/types";
import { ProviderBadge } from "@/components/ui";

interface ModelCardProps {
  model: ModelInfo;
  isSelected: boolean;
  isPrimary: boolean;
  isDisabled: boolean;
  showPrimaryButton: boolean;
  onToggle: () => void;
  onSetPrimary: () => void;
}

export function ModelCard({
  model,
  isSelected,
  isPrimary,
  isDisabled,
  showPrimaryButton,
  onToggle,
  onSetPrimary,
}: ModelCardProps) {
  return (
    <div
      className={`flex items-start p-3 rounded-lg border transition-all ${
        isSelected
          ? isPrimary
            ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20 ring-2 ring-violet-300 dark:ring-violet-700"
            : "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
          : isDisabled
          ? "border-zinc-200 dark:border-zinc-800 opacity-50"
          : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
      }`}
    >
      <label
        className={`flex items-start flex-1 ${
          isDisabled ? "cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggle}
          disabled={isDisabled}
          className="w-4 h-4 mt-0.5 text-violet-600 rounded focus:ring-violet-500 disabled:opacity-50"
        />
        <div className="ml-3 flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
              {model.displayName}
            </span>
            <ProviderBadge provider={model.provider} />
            {isPrimary && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300">
                Reviewer
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2">
            {model.description}
          </p>
          <div className="flex gap-3 mt-1 text-xs text-zinc-400">
            <span>In: {(model.inputTokenLimit / 1000).toFixed(0)}k tokens</span>
            <span>Out: {(model.outputTokenLimit / 1000).toFixed(0)}k tokens</span>
          </div>
        </div>
      </label>
      {showPrimaryButton && (
        <button
          type="button"
          onClick={onSetPrimary}
          className={`ml-2 px-2 py-1 text-xs rounded transition-colors ${
            isPrimary
              ? "bg-amber-500 text-white cursor-default"
              : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-amber-100 dark:hover:bg-amber-900 hover:text-amber-700 dark:hover:text-amber-300"
          }`}
          disabled={isPrimary}
        >
          {isPrimary ? "Reviewer" : "Set as Reviewer"}
        </button>
      )}
    </div>
  );
}
