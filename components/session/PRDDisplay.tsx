import type { PRD } from "@/lib/types";
import { PriorityBadge } from "@/components/ui";

interface PRDDisplayProps {
  prd: PRD;
}

export function PRDDisplay({ prd }: PRDDisplayProps) {
  return (
    <div className="space-y-6">
      <ProblemSection problem={prd.problem} />
      <TargetUsersSection users={prd.targetUsers} />
      <GoalsSection goals={prd.goals} />
      <FeaturesSection features={prd.features} />
      <UserFlowsSection flows={prd.userFlows} />
      {prd.diagrams.length > 0 && <DiagramsSection diagrams={prd.diagrams} />}
      <AssumptionsRisksSection assumptions={prd.assumptions} risks={prd.risks} />
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
      {children}
    </h3>
  );
}

function ProblemSection({ problem }: { problem: string }) {
  return (
    <section>
      <SectionTitle>Problem Statement</SectionTitle>
      <p className="text-zinc-600 dark:text-zinc-400">{problem}</p>
    </section>
  );
}

function TargetUsersSection({ users }: { users: string[] }) {
  return (
    <section>
      <SectionTitle>Target Users</SectionTitle>
      <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400">
        {users.map((user, i) => (
          <li key={i}>{user}</li>
        ))}
      </ul>
    </section>
  );
}

function GoalsSection({ goals }: { goals: string[] }) {
  return (
    <section>
      <SectionTitle>Goals</SectionTitle>
      <ul className="list-disc list-inside text-zinc-600 dark:text-zinc-400">
        {goals.map((goal, i) => (
          <li key={i}>{goal}</li>
        ))}
      </ul>
    </section>
  );
}

function FeaturesSection({ features }: { features: PRD["features"] }) {
  return (
    <section>
      <SectionTitle>Features</SectionTitle>
      <div className="space-y-3">
        {features.map((feature) => (
          <div
            key={feature.id}
            className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-700"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {feature.name}
              </span>
              <PriorityBadge priority={feature.priority} />
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function UserFlowsSection({ flows }: { flows: PRD["userFlows"] }) {
  return (
    <section>
      <SectionTitle>User Flows</SectionTitle>
      <div className="space-y-4">
        {flows.map((flow) => (
          <div key={flow.id}>
            <h4 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              {flow.name}
            </h4>
            <ol className="list-decimal list-inside text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
              {flow.steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function DiagramsSection({ diagrams }: { diagrams: PRD["diagrams"] }) {
  return (
    <section>
      <SectionTitle>Diagrams</SectionTitle>
      <div className="space-y-4">
        {diagrams.map((diagram) => (
          <div key={diagram.id}>
            <h4 className="font-medium text-zinc-900 dark:text-zinc-100 mb-2">
              {diagram.title}
            </h4>
            <pre className="p-4 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs overflow-x-auto">
              {diagram.mermaid}
            </pre>
          </div>
        ))}
      </div>
    </section>
  );
}

function AssumptionsRisksSection({
  assumptions,
  risks,
}: {
  assumptions: string[];
  risks: string[];
}) {
  if (assumptions.length === 0 && risks.length === 0) return null;

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {assumptions.length > 0 && (
        <section>
          <SectionTitle>Assumptions</SectionTitle>
          <ul className="list-disc list-inside text-sm text-zinc-600 dark:text-zinc-400">
            {assumptions.map((assumption, i) => (
              <li key={i}>{assumption}</li>
            ))}
          </ul>
        </section>
      )}

      {risks.length > 0 && (
        <section>
          <SectionTitle>Risks</SectionTitle>
          <ul className="list-disc list-inside text-sm text-zinc-600 dark:text-zinc-400">
            {risks.map((risk, i) => (
              <li key={i}>{risk}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
