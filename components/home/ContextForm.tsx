"use client";

import { useState } from "react";

interface ContextFormProps {
  targetPlatform: string;
  targetAudience: string;
  constraints: string;
  onTargetPlatformChange: (value: string) => void;
  onTargetAudienceChange: (value: string) => void;
  onConstraintsChange: (value: string) => void;
}

export function ContextForm({
  targetPlatform,
  targetAudience,
  constraints,
  onTargetPlatformChange,
  onTargetAudienceChange,
  onConstraintsChange,
}: ContextFormProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-sm text-violet-600 dark:text-violet-400 hover:underline"
      >
        {isExpanded ? "- Hide" : "+ Add"} additional context
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-3 p-4 rounded-lg bg-zinc-100 dark:bg-zinc-800/50">
          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Target Platform
            </label>
            <select
              value={targetPlatform}
              onChange={(e) => onTargetPlatformChange(e.target.value)}
              className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm"
            >
              <option value="">Not specified</option>
              <option value="web">Web</option>
              <option value="mobile">Mobile</option>
              <option value="desktop">Desktop</option>
              <option value="internal-tool">Internal Tool</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Target Audience
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => onTargetAudienceChange(e.target.value)}
              placeholder="e.g., developers, small business owners"
              className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
              Constraints
            </label>
            <input
              type="text"
              value={constraints}
              onChange={(e) => onConstraintsChange(e.target.value)}
              placeholder="e.g., must work offline, budget limited"
              className="w-full px-3 py-2 rounded border border-zinc-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
