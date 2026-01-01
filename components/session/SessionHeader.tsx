import { StatusBadge } from "@/components/ui";

interface SessionHeaderProps {
  idea: string;
  status: string;
}

export function SessionHeader({ idea, status }: SessionHeaderProps) {
  return (
    <div className="flex items-start justify-between">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          PRD Generation
        </h1>
        <p className="text-zinc-500 text-sm mt-1 max-w-xl truncate">{idea}</p>
      </div>
      <StatusBadge status={status} />
    </div>
  );
}
