"use client";

import { useState } from "react";
import type { CompareResponse, ModelId } from "@/lib/types";
import { TabPills, TabPill, ErrorMessage } from "@/components/ui";
import { PRDDisplay } from "./PRDDisplay";

interface CompareViewProps {
  compare: CompareResponse;
}

export function CompareView({ compare }: CompareViewProps) {
  const [selectedModel, setSelectedModel] = useState<ModelId>(
    compare.outputs[0]?.modelId || ""
  );

  const currentOutput = compare.outputs.find((o) => o.modelId === selectedModel);
  const prd = currentOutput?.prd;

  return (
    <div className="space-y-4">
      <TabPills>
        {compare.outputs.map((output) => (
          <TabPill
            key={output.modelId}
            active={selectedModel === output.modelId}
            onClick={() => setSelectedModel(output.modelId)}
          >
            {output.modelId}
          </TabPill>
        ))}
      </TabPills>

      {prd && <PRDDisplay prd={prd} />}

      {currentOutput?.error && <ErrorMessage message={currentOutput.error} />}
    </div>
  );
}
