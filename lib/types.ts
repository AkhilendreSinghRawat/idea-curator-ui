/**
 * Types matching backend schemas
 */

export type IdeationMode = "structured" | "exploration";

// Dynamic model IDs - any Gemini model that supports generateContent
export type ModelId = string;

export type SessionStatus =
  | "created"
  | "generating"
  | "reviewing"
  | "ready"
  | "curating"
  | "completed"
  | "failed";

export type ModelOutputStatus =
  | "pending"
  | "generating"
  | "generated"
  | "reviewing"
  | "reviewed"
  | "failed"
  | "skipped";

export type FeaturePriority = "must-have" | "nice-to-have" | "future";

export type DiagramType = "user-flow" | "system-context" | "sequence";

export interface Feature {
  id: string;
  name: string;
  description: string;
  priority: FeaturePriority;
}

export interface UserFlow {
  id: string;
  name: string;
  steps: string[];
}

export interface Diagram {
  id: string;
  type: DiagramType;
  title: string;
  mermaid: string;
}

export interface PRD {
  meta: {
    model: string;
    mode: IdeationMode;
    generatedAt: string;
  };
  problem: string;
  targetUsers: string[];
  goals: string[];
  nonGoals: string[];
  features: Feature[];
  userFlows: UserFlow[];
  diagrams: Diagram[];
  assumptions: string[];
  risks: string[];
}

export interface RemovedItem {
  type: "feature" | "flow" | "diagram";
  id: string;
  reason: string;
}

export interface ReviewOutput {
  reviewedPRD: PRD;
  reviewNotes: string[];
  removedItems: RemovedItem[];
}

export interface ModelOutput {
  modelId: ModelId;
  status: ModelOutputStatus;
  prd: PRD | null;
  reviewedPRD: PRD | null;
  reviewOutput: ReviewOutput | null;
  error: string | null;
  generatedAt: string | null;
  reviewedAt: string | null;
}

/**
 * BYOK (Bring Your Own Key) - Required user-provided API keys
 * At least one API key (Gemini or OpenRouter) is required
 * Keys are stored in memory only for session lifetime and never persisted
 */
export interface ApiKeys {
  geminiApiKey?: string;
  openRouterApiKey?: string;
}

export interface CreateSessionInput {
  idea: string;
  mode: IdeationMode;
  models: ModelId[];
  primaryModel: ModelId; // User-selected primary model for review
  context?: {
    targetPlatform?: "web" | "mobile" | "desktop" | "internal-tool";
    targetAudience?: string;
    constraints?: string;
  };
  // BYOK: Required user-provided API keys (at least one required)
  apiKeys: ApiKeys;
}

export interface CurateInput {
  primaryModel: ModelId;
  selectedFeatures: Array<{ id: string; fromModel: ModelId }>;
  selectedFlows: Array<{ id: string; fromModel: ModelId }>;
  selectedDiagrams: Array<{ id: string; fromModel: ModelId }>;
}

export interface Session {
  id: string;
  status: SessionStatus;
  input: CreateSessionInput;
  outputs: ModelOutput[];
  curatedPRD: PRD | null;
  curateInput: CurateInput | null;
  createdAt: string;
  updatedAt: string;
  expiresAt: string;
}

export interface CompareOutput {
  modelId: ModelId;
  status: ModelOutputStatus;
  prd: PRD | null;
  reviewNotes: string[];
  removedItems: RemovedItem[];
  error: string | null;
}

export interface CompareResponse {
  sessionId: string;
  mode: IdeationMode;
  idea: string;
  outputs: CompareOutput[];
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  configured: boolean;
  models: {
    count: number;
    primary: ModelId | null;
  };
  sessions: {
    active: number;
  };
}

export type ProviderType = "gemini" | "openrouter";

export interface ModelInfo {
  id: ModelId;
  displayName: string;
  description: string;
  provider: ProviderType;
  inputTokenLimit: number;
  outputTokenLimit: number;
}
