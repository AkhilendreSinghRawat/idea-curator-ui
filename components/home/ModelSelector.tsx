import { useState } from "react";
import type { ModelInfo, ModelId } from "@/lib/types";
import { Spinner, WarningMessage, Button } from "@/components/ui";
import { TabPills, TabPill } from "@/components/ui/Tabs";
import { ModelCard } from "./ModelCard";

interface ModelSelectorProps {
  models: ModelInfo[];
  selectedModels: ModelId[];
  primaryModel: ModelId | null;
  maxModels: number;
  loading: boolean;
  loadingGemini?: boolean;
  onToggleModel: (modelId: ModelId) => void;
  onSetPrimary: (modelId: ModelId) => void;
  onFetchGeminiModels?: (apiKey: string) => void;
}

export function ModelSelector({
  models,
  selectedModels,
  primaryModel,
  maxModels,
  loading,
  loadingGemini = false,
  onToggleModel,
  onSetPrimary,
  onFetchGeminiModels,
}: ModelSelectorProps) {
  // Group models by provider
  const openRouterModels = models.filter((m) => m.provider === "openrouter");
  const geminiModels = models.filter((m) => m.provider === "gemini");

  // Tab state - default to openrouter if available, otherwise gemini
  const [activeTab, setActiveTab] = useState<"openrouter" | "gemini">(
    openRouterModels.length > 0 ? "openrouter" : "gemini"
  );

  // Gemini API key state
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showGeminiKey, setShowGeminiKey] = useState(false);

  const handleFetchGeminiModels = () => {
    if (geminiApiKey && onFetchGeminiModels) {
      onFetchGeminiModels(geminiApiKey);
    }
  };

  const renderModelList = (groupModels: ModelInfo[]) => {
    if (groupModels.length === 0) {
      return (
        <div className="p-4 text-sm text-center text-zinc-500">
          No models available
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {groupModels.map((model) => {
          const isSelected = selectedModels.includes(model.id);
          const isPrimary = primaryModel === model.id;
          const isDisabled = !isSelected && selectedModels.length >= maxModels;

          return (
            <ModelCard
              key={model.id}
              model={model}
              isSelected={isSelected}
              isPrimary={isPrimary}
              isDisabled={isDisabled}
              showPrimaryButton={isSelected && selectedModels.length > 1}
              onToggle={() => onToggleModel(model.id)}
              onSetPrimary={() => onSetPrimary(model.id)}
            />
          );
        })}
      </div>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          AI Models
        </label>
        <span className="text-xs text-zinc-500">
          {selectedModels.length}/{maxModels} selected
        </span>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 p-4 text-sm text-zinc-500">
          <Spinner size="sm" />
          Loading available models...
        </div>
      ) : models.length === 0 ? (
        <WarningMessage message="No models available. Check that the backend is running and API keys are configured." />
      ) : (
        <>
          {/* Tabs */}
          <TabPills className="mb-3">
            <TabPill
              active={activeTab === "openrouter"}
              onClick={() => setActiveTab("openrouter")}
            >
              OpenRouter Models ({openRouterModels.length})
            </TabPill>
            <TabPill
              active={activeTab === "gemini"}
              onClick={() => setActiveTab("gemini")}
            >
              Gemini Models ({geminiModels.length})
            </TabPill>
          </TabPills>

          {/* Model list for active tab */}
          <div>
            {activeTab === "openrouter" && (
              <div className="max-h-[50vh] overflow-y-auto">
                {renderModelList(openRouterModels)}
              </div>
            )}
            {activeTab === "gemini" && (
              <>
                {geminiModels.length === 0 ? (
                  <div className="p-4 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
                    <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-3">
                      Add Gemini API Key
                    </h4>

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
                            <li>
                              Never logged, saved to disk, or returned in
                              responses
                            </li>
                            <li>Automatically deleted when session expires</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="gemini-key-input"
                          className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1"
                        >
                          Gemini API Key
                        </label>
                        <div className="relative">
                          <input
                            id="gemini-key-input"
                            type={showGeminiKey ? "text" : "password"}
                            value={geminiApiKey}
                            onChange={(e) => setGeminiApiKey(e.target.value)}
                            placeholder="AIza..."
                            className="w-full px-3 py-2 pr-10 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setShowGeminiKey(!showGeminiKey)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                          >
                            {showGeminiKey ? (
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            )}
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">
                          Get your key from{" "}
                          <a
                            href="https://aistudio.google.com/app/apikey"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-violet-600 hover:underline"
                          >
                            Google AI Studio
                          </a>
                        </p>
                      </div>

                      <Button
                        type="button"
                        onClick={handleFetchGeminiModels}
                        disabled={!geminiApiKey || loadingGemini}
                        loading={loadingGemini}
                        className="w-full"
                      >
                        Fetch Gemini Models
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="max-h-[50vh] overflow-y-auto">
                      {renderModelList(geminiModels)}
                    </div>
                    <div className="mt-3 p-3 border border-zinc-200 dark:border-zinc-700 rounded-lg bg-zinc-50 dark:bg-zinc-800/50">
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">
                        Update your Gemini API key to refresh models
                      </p>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type={showGeminiKey ? "text" : "password"}
                            value={geminiApiKey}
                            onChange={(e) => setGeminiApiKey(e.target.value)}
                            placeholder="AIza..."
                            className="w-full px-3 py-2 pr-10 text-sm border border-zinc-300 dark:border-zinc-600 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                          />
                          <button
                            type="button"
                            onClick={() => setShowGeminiKey(!showGeminiKey)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                          >
                            {showGeminiKey ? (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                            )}
                          </button>
                        </div>
                        <Button
                          type="button"
                          onClick={handleFetchGeminiModels}
                          disabled={!geminiApiKey || loadingGemini}
                          loading={loadingGemini}
                          size="sm"
                        >
                          Update
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {selectedModels.length > 1 && (
            <p className="mt-2 text-xs text-zinc-500">
              The reviewer model reviews and validates all generated PRDs for
              quality and consistency.
            </p>
          )}
        </>
      )}
    </div>
  );
}
