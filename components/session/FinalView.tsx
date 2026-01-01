"use client";

import { useState } from "react";
import type { PRD } from "@/lib/types";
import { Button, TabPills, TabPill } from "@/components/ui";
import { PRDDisplay } from "./PRDDisplay";

interface FinalViewProps {
  prd: PRD;
  markdown: string | null;
  onCopyMarkdown: () => void;
}

export function FinalView({ prd, markdown, onCopyMarkdown }: FinalViewProps) {
  const [showMarkdown, setShowMarkdown] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <TabPills>
          <TabPill active={!showMarkdown} onClick={() => setShowMarkdown(false)}>
            Formatted
          </TabPill>
          <TabPill active={showMarkdown} onClick={() => setShowMarkdown(true)}>
            Markdown
          </TabPill>
        </TabPills>

        {showMarkdown && (
          <Button variant="secondary" size="sm" onClick={onCopyMarkdown}>
            Copy Markdown
          </Button>
        )}
      </div>

      {showMarkdown ? (
        <pre className="p-4 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-sm overflow-x-auto whitespace-pre-wrap font-mono">
          {markdown}
        </pre>
      ) : (
        <PRDDisplay prd={prd} />
      )}
    </div>
  );
}
