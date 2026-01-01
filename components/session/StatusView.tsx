import type { Session, ModelOutput } from "@/lib/types";
import { StatusBadge } from "@/components/ui";

interface StatusViewProps {
  session: Session;
}

export function StatusView({ session }: StatusViewProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        {session.outputs.map((output) => (
          <ModelStatusCard key={output.modelId} output={output} />
        ))}
      </div>

      {(session.status === "generating" || session.status === "reviewing") && (
        <p className="text-center text-zinc-500 text-sm">
          {session.status === "generating"
            ? "Generating PRDs from selected models..."
            : "Reviewing PRDs for quality..."}
        </p>
      )}
    </div>
  );
}

function ModelStatusCard({ output }: { output: ModelOutput }) {
  return (
    <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-zinc-900 dark:text-zinc-100">
          {output.modelId}
        </span>
        <StatusBadge status={output.status} />
      </div>
      {output.error && (
        <p className="text-xs text-red-500 mt-2 truncate">{output.error}</p>
      )}
      {output.status === "generating" && (
        <div className="mt-2">
          <div className="h-1 bg-zinc-200 dark:bg-zinc-700 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full animate-pulse w-2/3" />
          </div>
        </div>
      )}
    </div>
  );
}
