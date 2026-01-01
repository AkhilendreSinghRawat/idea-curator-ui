"use client";

import type {
  CompareResponse,
  ModelId,
  Feature,
  UserFlow,
  Diagram,
} from "@/lib/types";
import { Button, Checkbox, PriorityBadge, Badge } from "@/components/ui";

interface CurateViewProps {
  compare: CompareResponse;
  selectedFeatures: Map<string, { id: string; fromModel: ModelId }>;
  selectedFlows: Map<string, { id: string; fromModel: ModelId }>;
  selectedDiagrams: Map<string, { id: string; fromModel: ModelId }>;
  primaryModel: ModelId | null;
  onToggleFeature: (feature: Feature, modelId: ModelId) => void;
  onToggleFlow: (flow: UserFlow, modelId: ModelId) => void;
  onToggleDiagram: (diagram: Diagram, modelId: ModelId) => void;
  onSetPrimaryModel: (modelId: ModelId) => void;
  onCurate: () => void;
  curating: boolean;
}

export function CurateView({
  compare,
  selectedFeatures,
  selectedFlows,
  selectedDiagrams,
  primaryModel,
  onToggleFeature,
  onToggleFlow,
  onToggleDiagram,
  onSetPrimaryModel,
  onCurate,
  curating,
}: CurateViewProps) {
  return (
    <div className="space-y-6">
      <PrimaryModelSelector
        outputs={compare.outputs}
        primaryModel={primaryModel}
        onSelect={onSetPrimaryModel}
      />

      <FeatureSelector
        outputs={compare.outputs}
        selectedFeatures={selectedFeatures}
        onToggle={onToggleFeature}
      />

      <FlowSelector
        outputs={compare.outputs}
        selectedFlows={selectedFlows}
        onToggle={onToggleFlow}
      />

      <DiagramSelector
        outputs={compare.outputs}
        selectedDiagrams={selectedDiagrams}
        onToggle={onToggleDiagram}
      />

      <Button
        onClick={onCurate}
        loading={curating}
        disabled={
          !primaryModel ||
          selectedFeatures.size === 0 ||
          selectedFlows.size === 0
        }
        className="w-full"
        size="lg"
      >
        {curating ? "Creating Final PRD..." : "Create Final PRD"}
      </Button>
    </div>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <h3 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
      {title} ({count} selected)
    </h3>
  );
}

function PrimaryModelSelector({
  outputs,
  primaryModel,
  onSelect,
}: {
  outputs: CompareResponse["outputs"];
  primaryModel: ModelId | null;
  onSelect: (modelId: ModelId) => void;
}) {
  return (
    <div>
      <h3 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
        Primary Model (for problem, goals, etc.)
      </h3>
      <div className="flex gap-2 flex-wrap">
        {outputs.map((output) => (
          <Button
            key={output.modelId}
            variant={primaryModel === output.modelId ? "primary" : "secondary"}
            size="sm"
            onClick={() => onSelect(output.modelId)}
          >
            {output.modelId}
          </Button>
        ))}
      </div>
    </div>
  );
}

function FeatureSelector({
  outputs,
  selectedFeatures,
  onToggle,
}: {
  outputs: CompareResponse["outputs"];
  selectedFeatures: Map<string, { id: string; fromModel: ModelId }>;
  onToggle: (feature: Feature, modelId: ModelId) => void;
}) {
  return (
    <div>
      <SectionHeader title="Select Features" count={selectedFeatures.size} />
      <div className="space-y-4">
        {outputs.map((output) => (
          <div key={output.modelId}>
            <p className="text-xs text-zinc-500 mb-2">{output.modelId}</p>
            <div className="grid gap-2 md:grid-cols-2">
              {output.prd?.features.map((feature) => {
                const key = `${output.modelId}-${feature.id}`;
                const isSelected = selectedFeatures.has(key);
                return (
                  <SelectableItem
                    key={feature.id}
                    isSelected={isSelected}
                    onClick={() => onToggle(feature, output.modelId)}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox checked={isSelected} />
                      <span className="font-medium text-sm">{feature.name}</span>
                      <PriorityBadge priority={feature.priority} />
                    </div>
                    <p className="text-xs text-zinc-500 mt-1 line-clamp-2">
                      {feature.description}
                    </p>
                  </SelectableItem>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlowSelector({
  outputs,
  selectedFlows,
  onToggle,
}: {
  outputs: CompareResponse["outputs"];
  selectedFlows: Map<string, { id: string; fromModel: ModelId }>;
  onToggle: (flow: UserFlow, modelId: ModelId) => void;
}) {
  return (
    <div>
      <SectionHeader title="Select User Flows" count={selectedFlows.size} />
      <div className="space-y-4">
        {outputs.map((output) => (
          <div key={output.modelId}>
            <p className="text-xs text-zinc-500 mb-2">{output.modelId}</p>
            <div className="grid gap-2">
              {output.prd?.userFlows.map((flow) => {
                const key = `${output.modelId}-${flow.id}`;
                const isSelected = selectedFlows.has(key);
                return (
                  <SelectableItem
                    key={flow.id}
                    isSelected={isSelected}
                    onClick={() => onToggle(flow, output.modelId)}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox checked={isSelected} />
                      <span className="font-medium text-sm">{flow.name}</span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1">
                      {flow.steps.length} steps
                    </p>
                  </SelectableItem>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiagramSelector({
  outputs,
  selectedDiagrams,
  onToggle,
}: {
  outputs: CompareResponse["outputs"];
  selectedDiagrams: Map<string, { id: string; fromModel: ModelId }>;
  onToggle: (diagram: Diagram, modelId: ModelId) => void;
}) {
  return (
    <div>
      <SectionHeader title="Select Diagrams" count={selectedDiagrams.size} />
      <div className="space-y-4">
        {outputs.map((output) => (
          <div key={output.modelId}>
            <p className="text-xs text-zinc-500 mb-2">{output.modelId}</p>
            <div className="grid gap-2 md:grid-cols-2">
              {output.prd?.diagrams.map((diagram) => {
                const key = `${output.modelId}-${diagram.id}`;
                const isSelected = selectedDiagrams.has(key);
                return (
                  <SelectableItem
                    key={diagram.id}
                    isSelected={isSelected}
                    onClick={() => onToggle(diagram, output.modelId)}
                  >
                    <div className="flex items-center gap-2">
                      <Checkbox checked={isSelected} />
                      <span className="font-medium text-sm">{diagram.title}</span>
                      <Badge>{diagram.type}</Badge>
                    </div>
                  </SelectableItem>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SelectableItem({
  children,
  isSelected,
  onClick,
}: {
  children: React.ReactNode;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-lg border text-left transition-all ${
        isSelected
          ? "border-violet-500 bg-violet-50 dark:bg-violet-900/20"
          : "border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600"
      }`}
    >
      {children}
    </button>
  );
}
