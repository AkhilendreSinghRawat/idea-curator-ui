import type { IdeationMode } from "@/lib/types";

interface ModeSelectorProps {
  value: IdeationMode;
  onChange: (mode: IdeationMode) => void;
}

const modes: { id: IdeationMode; title: string; description: string }[] = [
  {
    id: "structured",
    title: "Structured",
    description: "Clear, execution-ready PRD with tight scope",
  },
  {
    id: "exploration",
    title: "Exploration",
    description: "Creative ideas with diverse perspectives",
  },
];

export function ModeSelector({ value, onChange }: ModeSelectorProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
        Ideation Mode
      </label>
      <div className="grid grid-cols-2 gap-3">
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onChange(mode.id)}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              value === mode.id
                ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
                : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
            }`}
          >
            <div className="font-medium text-zinc-900 dark:text-zinc-100">
              {mode.title}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {mode.description}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
