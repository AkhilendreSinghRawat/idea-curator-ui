"use client";

import { useState, useCallback } from "react";
import { fetchOpenRouterModels, fetchGeminiModels, ApiError } from "@/lib/api";
import type { ModelInfo, ModelId } from "@/lib/types";

const MAX_MODELS = 3;

export function useModels() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [selectedModels, setSelectedModels] = useState<ModelId[]>([]);
  const [primaryModel, setPrimaryModel] = useState<ModelId | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  /**
   * Fetch OpenRouter models (public API - no key required)
   */
  const loadOpenRouterModels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchOpenRouterModels();
      const fetchedModels = response.models;

      setModels(fetchedModels);

      // Auto-select the first OpenRouter model as default
      if (fetchedModels.length > 0) {
        setSelectedModels([fetchedModels[0].id]);
        setPrimaryModel(fetchedModels[0].id);
      }
    } catch (err) {
      console.error("Failed to load OpenRouter models:", err);

      if (err instanceof ApiError) {
        setError(
          err.status === 0
            ? "Network error: Unable to connect to the server"
            : err.message
        );
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to fetch OpenRouter models");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch Gemini models using API key and merge with existing models
   */
  const loadGeminiModels = useCallback(
    async (geminiApiKey: string) => {
      setLoadingGemini(true);
      setWarnings([]);
      try {
        const response = await fetchGeminiModels(geminiApiKey);
        const geminiModels = response.models;

        // Merge with existing models (OpenRouter)
        setModels((prev) => {
          // Remove any existing Gemini models and add new ones
          const nonGeminiModels = prev.filter((m) => m.provider !== "gemini");
          return [...nonGeminiModels, ...geminiModels];
        });

        // Auto-select first Gemini model if none selected
        if (selectedModels.length === 0 && geminiModels.length > 0) {
          setSelectedModels([geminiModels[0].id]);
          setPrimaryModel(geminiModels[0].id);
        }
      } catch (err) {
        console.error("Failed to load Gemini models:", err);

        let errorMessage: string;
        if (err instanceof ApiError) {
          if (err.status === 0) {
            errorMessage = "Network error: Unable to connect to the server";
          } else if (err.status === 401 || err.status === 403) {
            errorMessage = "Invalid API key. Please check your Gemini API key.";
          } else {
            errorMessage = err.message;
          }
        } else if (err instanceof Error) {
          errorMessage = err.message;
        } else {
          errorMessage = "Failed to fetch Gemini models. Check your API key.";
        }

        setWarnings([errorMessage]);
      } finally {
        setLoadingGemini(false);
      }
    },
    [selectedModels.length]
  );

  const toggleModel = useCallback((modelId: ModelId) => {
    setSelectedModels((prev) => {
      if (prev.includes(modelId)) {
        // Removing a model
        const newSelection = prev.filter((m) => m !== modelId);
        // If removing the primary model, set a new primary
        setPrimaryModel((currentPrimary) => {
          if (currentPrimary === modelId && newSelection.length > 0) {
            return newSelection[0];
          } else if (newSelection.length === 0) {
            return null;
          }
          return currentPrimary;
        });
        return newSelection;
      }
      // Adding a model - enforce max selection
      if (prev.length >= MAX_MODELS) {
        return prev;
      }
      const newSelection = [...prev, modelId];
      // If this is the first model, set it as primary
      if (newSelection.length === 1) {
        setPrimaryModel(modelId);
      }
      return newSelection;
    });
  }, []);

  const selectPrimaryModel = useCallback((modelId: ModelId) => {
    setPrimaryModel(modelId);
  }, []);

  return {
    models,
    selectedModels,
    primaryModel,
    loading,
    loadingGemini,
    error,
    warnings,
    maxModels: MAX_MODELS,
    toggleModel,
    selectPrimaryModel,
    loadOpenRouterModels,
    loadGeminiModels,
  };
}
