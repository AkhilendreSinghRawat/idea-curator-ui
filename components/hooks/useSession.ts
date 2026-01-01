"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getSession,
  getCompare,
  curateSession,
  getFinalPRD,
} from "@/lib/api";
import type {
  Session,
  CompareResponse,
  PRD,
  ModelId,
  CurateInput,
  Feature,
  UserFlow,
  Diagram,
} from "@/lib/types";

type ViewMode = "status" | "compare" | "curate" | "final";

export function useSession(sessionId: string) {
  const [session, setSession] = useState<Session | null>(null);
  const [compare, setCompare] = useState<CompareResponse | null>(null);
  const [finalPRD, setFinalPRD] = useState<PRD | null>(null);
  const [finalMarkdown, setFinalMarkdown] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("status");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Curation state
  const [selectedFeatures, setSelectedFeatures] = useState<
    Map<string, { id: string; fromModel: ModelId }>
  >(new Map());
  const [selectedFlows, setSelectedFlows] = useState<
    Map<string, { id: string; fromModel: ModelId }>
  >(new Map());
  const [selectedDiagrams, setSelectedDiagrams] = useState<
    Map<string, { id: string; fromModel: ModelId }>
  >(new Map());
  const [primaryModel, setPrimaryModel] = useState<ModelId | null>(null);
  const [curating, setCurating] = useState(false);

  const loadCompare = useCallback(async () => {
    try {
      const data = await getCompare(sessionId);
      setCompare(data);

      // Pre-select first model as primary
      if (data.outputs.length > 0 && !primaryModel) {
        setPrimaryModel(data.outputs[0].modelId);
      }
    } catch (err) {
      console.error("Failed to load compare:", err);
    }
  }, [sessionId, primaryModel]);

  const loadFinalPRD = useCallback(async () => {
    try {
      const [prd, markdown] = await Promise.all([
        getFinalPRD(sessionId) as Promise<PRD>,
        getFinalPRD(sessionId, "markdown") as Promise<string>,
      ]);
      setFinalPRD(prd);
      setFinalMarkdown(markdown);
    } catch (err) {
      console.error("Failed to load final PRD:", err);
    }
  }, [sessionId]);

  const loadSession = useCallback(async () => {
    try {
      const data = await getSession(sessionId);
      setSession(data);

      // Auto-transition based on status
      if (data.status === "ready" && viewMode === "status") {
        setViewMode("compare");
        loadCompare();
      } else if (data.status === "completed") {
        setViewMode("final");
        loadFinalPRD();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load session");
    } finally {
      setLoading(false);
    }
  }, [sessionId, viewMode, loadCompare, loadFinalPRD]);

  // Poll for status updates
  useEffect(() => {
    loadSession();

    const interval = setInterval(() => {
      if (
        session?.status === "generating" ||
        session?.status === "reviewing" ||
        session?.status === "created"
      ) {
        loadSession();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [loadSession, session?.status]);

  // Load compare when switching to compare view
  useEffect(() => {
    if (viewMode === "compare" && !compare) {
      loadCompare();
    }
  }, [viewMode, compare, loadCompare]);

  const toggleFeature = useCallback((feature: Feature, modelId: ModelId) => {
    const key = `${modelId}-${feature.id}`;
    setSelectedFeatures((prev) => {
      const next = new Map(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.set(key, { id: feature.id, fromModel: modelId });
      }
      return next;
    });
  }, []);

  const toggleFlow = useCallback((flow: UserFlow, modelId: ModelId) => {
    const key = `${modelId}-${flow.id}`;
    setSelectedFlows((prev) => {
      const next = new Map(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.set(key, { id: flow.id, fromModel: modelId });
      }
      return next;
    });
  }, []);

  const toggleDiagram = useCallback((diagram: Diagram, modelId: ModelId) => {
    const key = `${modelId}-${diagram.id}`;
    setSelectedDiagrams((prev) => {
      const next = new Map(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.set(key, { id: diagram.id, fromModel: modelId });
      }
      return next;
    });
  }, []);

  const handleCurate = useCallback(async () => {
    if (
      !primaryModel ||
      selectedFeatures.size === 0 ||
      selectedFlows.size === 0
    ) {
      setError("Please select at least one feature and one flow");
      return;
    }

    setCurating(true);
    setError(null);

    try {
      const input: CurateInput = {
        primaryModel,
        selectedFeatures: Array.from(selectedFeatures.values()),
        selectedFlows: Array.from(selectedFlows.values()),
        selectedDiagrams: Array.from(selectedDiagrams.values()),
      };

      await curateSession(sessionId, input);
      await loadSession();
      setViewMode("final");
      await loadFinalPRD();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to curate PRD");
    } finally {
      setCurating(false);
    }
  }, [
    sessionId,
    primaryModel,
    selectedFeatures,
    selectedFlows,
    selectedDiagrams,
    loadSession,
    loadFinalPRD,
  ]);

  const copyMarkdown = useCallback(() => {
    if (finalMarkdown) {
      navigator.clipboard.writeText(finalMarkdown);
    }
  }, [finalMarkdown]);

  return {
    session,
    compare,
    finalPRD,
    finalMarkdown,
    viewMode,
    setViewMode,
    error,
    setError,
    loading,
    selectedFeatures,
    selectedFlows,
    selectedDiagrams,
    primaryModel,
    setPrimaryModel,
    curating,
    toggleFeature,
    toggleFlow,
    toggleDiagram,
    handleCurate,
    copyMarkdown,
    loadCompare,
  };
}
