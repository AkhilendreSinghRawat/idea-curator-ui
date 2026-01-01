/**
 * API Client for Idea Curator Backend
 */

import type {
  Session,
  CreateSessionInput,
  CurateInput,
  CompareResponse,
  HealthResponse,
  ModelInfo,
  PRD,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
    });

    // Try to parse JSON response
    let data: any;
    try {
      data = await response.json();
    } catch (parseError) {
      // If JSON parsing fails and response is not ok, throw a generic error
      if (!response.ok) {
        throw new ApiError(
          response.status,
          `Request failed with status ${response.status}`,
          undefined
        );
      }
      // If response is ok but not JSON, throw parsing error
      throw new ApiError(
        500,
        "Failed to parse response as JSON",
        parseError
      );
    }

    if (!response.ok) {
      throw new ApiError(
        response.status,
        data.error || `Request failed with status ${response.status}`,
        data.details
      );
    }

    return data as T;
  } catch (error) {
    // If it's already an ApiError, rethrow it
    if (error instanceof ApiError) {
      throw error;
    }
    // Network errors or other fetch failures
    throw new ApiError(
      0,
      error instanceof Error ? error.message : "Network request failed",
      error
    );
  }
}

/**
 * Health & Info
 */
export async function getHealth(): Promise<HealthResponse> {
  return fetchApi<HealthResponse>("/health");
}

/**
 * Fetch OpenRouter models (public API - no API key required)
 * @returns List of available OpenRouter models
 */
export async function fetchOpenRouterModels(): Promise<{
  models: ModelInfo[];
  count: number;
}> {
  return fetchApi("/models/openrouter", {
    method: "GET",
  });
}

/**
 * Fetch Gemini models using user-provided API key
 * @param geminiApiKey - User's Gemini API key
 * @returns List of available Gemini models
 */
export async function fetchGeminiModels(geminiApiKey: string): Promise<{
  models: ModelInfo[];
  count: number;
}> {
  return fetchApi("/models/gemini", {
    method: "POST",
    body: JSON.stringify({ geminiApiKey }),
  });
}

/**
 * Sessions
 */
export async function createSession(
  input: CreateSessionInput
): Promise<{ sessionId: string; status: string; message: string }> {
  return fetchApi("/sessions", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getSession(sessionId: string): Promise<Session> {
  return fetchApi<Session>(`/sessions/${sessionId}`);
}

export async function startGeneration(
  sessionId: string
): Promise<{ sessionId: string; status: string; message: string }> {
  return fetchApi(`/sessions/${sessionId}/generate`, {
    method: "POST",
  });
}

export async function getCompare(sessionId: string): Promise<CompareResponse> {
  return fetchApi<CompareResponse>(`/sessions/${sessionId}/compare`);
}

export async function curateSession(
  sessionId: string,
  input: CurateInput
): Promise<{ sessionId: string; status: string; curatedPRD: PRD; warnings: string[] }> {
  return fetchApi(`/sessions/${sessionId}/curate`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getFinalPRD(
  sessionId: string,
  format?: "json" | "markdown"
): Promise<PRD | string> {
  const endpoint =
    format === "markdown"
      ? `/sessions/${sessionId}/prd?format=markdown`
      : `/sessions/${sessionId}/prd`;

  if (format === "markdown") {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok) {
        // Try to parse error message from JSON
        try {
          const data = await response.json();
          throw new ApiError(
            response.status,
            data.error || `Request failed with status ${response.status}`
          );
        } catch (parseError) {
          // If JSON parsing fails, throw generic error
          throw new ApiError(
            response.status,
            `Request failed with status ${response.status}`
          );
        }
      }
      return response.text();
    } catch (error) {
      // If it's already an ApiError, rethrow it
      if (error instanceof ApiError) {
        throw error;
      }
      // Network errors
      throw new ApiError(
        0,
        error instanceof Error ? error.message : "Network request failed"
      );
    }
  }

  return fetchApi<PRD>(endpoint);
}

export async function deleteSession(sessionId: string): Promise<void> {
  await fetchApi(`/sessions/${sessionId}`, {
    method: "DELETE",
  });
}

export { ApiError };
