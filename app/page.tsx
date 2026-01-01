"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSession, startGeneration } from "@/lib/api";
import type { IdeationMode, ApiKeys } from "@/lib/types";
import { Button, ErrorMessage } from "@/components/ui";
import {
  IdeaInput,
  ModeSelector,
  ModelSelector,
  ContextForm,
} from "@/components/home";
import { useModels } from "@/components/hooks";

export default function Home() {
  const router = useRouter();
  const {
    models,
    selectedModels,
    primaryModel,
    loading: loadingModels,
    loadingGemini,
    error: modelsError,
    warnings: modelsWarnings,
    maxModels,
    toggleModel,
    selectPrimaryModel,
    loadOpenRouterModels,
    loadGeminiModels,
  } = useModels();

  const [idea, setIdea] = useState("");
  const [mode, setMode] = useState<IdeationMode>("structured");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Optional context
  const [targetPlatform, setTargetPlatform] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [constraints, setConstraints] = useState("");

  // BYOK: Required user-provided API keys
  const [apiKeys, setApiKeys] = useState<ApiKeys>({});
  const [showOpenRouterKeyModal, setShowOpenRouterKeyModal] = useState(false);
  const [openRouterApiKey, setOpenRouterApiKey] = useState("");
  const [showOpenRouterKey, setShowOpenRouterKey] = useState(false);

  // Auto-fetch OpenRouter models on mount
  useEffect(() => {
    loadOpenRouterModels();
  }, [loadOpenRouterModels]);

  // Handle Gemini models fetch
  const handleFetchGeminiModels = async (geminiApiKey: string) => {
    await loadGeminiModels(geminiApiKey);
    setApiKeys((prev) => ({ ...prev, geminiApiKey }));
  };

  // Handle OpenRouter API key submission
  const handleOpenRouterKeySubmit = () => {
    if (!openRouterApiKey) return;
    setApiKeys((prev) => ({ ...prev, openRouterApiKey }));
    setShowOpenRouterKeyModal(false);
    // Re-trigger the form submission
    setTimeout(() => {
      const form = document.querySelector("form");
      if (form) {
        form.dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true })
        );
      }
    }, 0);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!idea.trim() || selectedModels.length === 0 || !primaryModel) return;

    // Check if any selected model is from OpenRouter
    const hasOpenRouterModel = selectedModels.some((id) =>
      models.find((m) => m.id === id && m.provider === "openrouter")
    );

    // If OpenRouter model is selected and no API key, show modal
    if (hasOpenRouterModel && !apiKeys.openRouterApiKey) {
      setShowOpenRouterKeyModal(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Build context if provided
      const context: {
        targetPlatform?: "web" | "mobile" | "desktop" | "internal-tool";
        targetAudience?: string;
        constraints?: string;
      } = {};

      if (targetPlatform) {
        context.targetPlatform = targetPlatform as
          | "web"
          | "mobile"
          | "desktop"
          | "internal-tool";
      }
      if (targetAudience.trim()) {
        context.targetAudience = targetAudience.trim();
      }
      if (constraints.trim()) {
        context.constraints = constraints.trim();
      }

      // Create session with required API keys (BYOK)
      const { sessionId } = await createSession({
        idea: idea.trim(),
        mode,
        models: selectedModels,
        primaryModel,
        context: Object.keys(context).length > 0 ? context : undefined,
        apiKeys,
      });

      // Start generation
      await startGeneration(sessionId);

      // Navigate to session page
      router.push(`/session/${sessionId}`);
    } catch (err) {
      console.error("Failed to create session:", err);
      setError(err instanceof Error ? err.message : "Failed to create session");
      setLoading(false);
    }
  }

  const displayError = error || modelsError;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Turn Ideas into PRDs
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Generate structured Product Requirements Documents using multiple AI
          perspectives
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Show warnings if Gemini fetch failed */}
        {modelsWarnings && modelsWarnings.length > 0 && (
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
            <div className="flex gap-2">
              <svg
                className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <div className="text-sm">
                <p className="font-medium text-amber-800 dark:text-amber-200">
                  Warning
                </p>
                <ul className="mt-1 space-y-1 text-amber-700 dark:text-amber-300">
                  {modelsWarnings.map((warning, i) => (
                    <li key={i}>{warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Model Selection */}
        {models.length > 0 && (
          <ModelSelector
            models={models}
            selectedModels={selectedModels}
            primaryModel={primaryModel}
            maxModels={maxModels}
            loading={loadingModels}
            loadingGemini={loadingGemini}
            onToggleModel={toggleModel}
            onSetPrimary={selectPrimaryModel}
            onFetchGeminiModels={handleFetchGeminiModels}
          />
        )}

        {/* Step 3: Idea Input (shown after models are available) */}
        {models.length > 0 && <IdeaInput value={idea} onChange={setIdea} />}

        {/* Step 4: Mode Selection */}
        {models.length > 0 && <ModeSelector value={mode} onChange={setMode} />}

        {/* Step 5: Optional Context */}
        {models.length > 0 && (
          <ContextForm
            targetPlatform={targetPlatform}
            targetAudience={targetAudience}
            constraints={constraints}
            onTargetPlatformChange={setTargetPlatform}
            onTargetAudienceChange={setTargetAudience}
            onConstraintsChange={setConstraints}
          />
        )}

        {displayError && <ErrorMessage message={displayError} />}

        {/* Submit Button (only shown when models are available) */}
        {models.length > 0 && (
          <Button
            type="submit"
            loading={loading}
            disabled={!idea.trim() || selectedModels.length === 0 || !primaryModel}
            className="w-full"
            size="lg"
          >
            Generate PRD
          </Button>
        )}
      </form>

      {/* OpenRouter API Key Modal */}
      {showOpenRouterKeyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
              OpenRouter API Key Required
            </h3>

            {/* Warning explaining why */}
            <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
              <div className="flex gap-2">
                <svg
                  className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div className="text-sm text-amber-800 dark:text-amber-200">
                  <p className="font-medium">Why we need this</p>
                  <p className="mt-1 text-amber-700 dark:text-amber-300">
                    You have selected OpenRouter models. An API key is required to generate PRDs with these models.
                  </p>
                </div>
              </div>
            </div>

            {/* Security Notice */}
            <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
              <div className="flex gap-2">
                <svg
                  className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <div className="text-sm text-emerald-800 dark:text-emerald-200">
                  <p className="font-medium">Your keys are secure</p>
                  <ul className="mt-1 space-y-0.5 text-emerald-700 dark:text-emerald-300 text-xs">
                    <li>Transmitted only over HTTPS</li>
                    <li>Stored in memory only for this session</li>
                    <li>Never logged, saved to disk, or returned in responses</li>
                    <li>Automatically deleted when session expires</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* API Key Input */}
            <div className="mb-6">
              <label
                htmlFor="openrouter-key-modal"
                className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
              >
                OpenRouter API Key
              </label>
              <div className="relative">
                <input
                  id="openrouter-key-modal"
                  type={showOpenRouterKey ? "text" : "password"}
                  value={openRouterApiKey}
                  onChange={(e) => setOpenRouterApiKey(e.target.value)}
                  placeholder="sk-or-..."
                  className="w-full px-3 py-2 pr-10 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleOpenRouterKeySubmit();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowOpenRouterKey(!showOpenRouterKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                >
                  {showOpenRouterKey ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Get your key from{" "}
                <a
                  href="https://openrouter.ai/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-violet-600 hover:underline"
                >
                  OpenRouter Dashboard
                </a>
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setShowOpenRouterKeyModal(false);
                  setOpenRouterApiKey("");
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleOpenRouterKeySubmit}
                disabled={!openRouterApiKey}
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
