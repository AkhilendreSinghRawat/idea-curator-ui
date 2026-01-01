"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { Spinner, Tabs, TabButton, ErrorMessage } from "@/components/ui";
import {
  SessionHeader,
  StatusView,
  CompareView,
  CurateView,
  FinalView,
} from "@/components/session";
import { useSession } from "@/components/hooks";

export default function SessionPage() {
  const params = useParams();
  const sessionId = params.id as string;

  const {
    session,
    compare,
    finalPRD,
    finalMarkdown,
    viewMode,
    setViewMode,
    error,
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
  } = useSession(sessionId);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Spinner size="lg" className="mx-auto mb-4 text-violet-500" />
          <p className="text-zinc-500">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
          Session Not Found
        </h2>
        <p className="text-zinc-500 mb-4">
          This session may have expired or doesn&apos;t exist.
        </p>
        <Link href="/" className="text-violet-600 hover:underline">
          Create a new session
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SessionHeader idea={session.input.idea} status={session.status} />

      {(session.status === "ready" || session.status === "completed") && (
        <Tabs>
          {session.status === "ready" && (
            <>
              <TabButton
                active={viewMode === "compare"}
                onClick={() => setViewMode("compare")}
              >
                Compare
              </TabButton>
              <TabButton
                active={viewMode === "curate"}
                onClick={() => setViewMode("curate")}
              >
                Curate
              </TabButton>
            </>
          )}
          {session.status === "completed" && (
            <TabButton
              active={viewMode === "final"}
              onClick={() => setViewMode("final")}
            >
              Final PRD
            </TabButton>
          )}
        </Tabs>
      )}

      {error && <ErrorMessage message={error} />}

      {viewMode === "status" && <StatusView session={session} />}

      {viewMode === "compare" && compare && <CompareView compare={compare} />}

      {viewMode === "curate" && compare && (
        <CurateView
          compare={compare}
          selectedFeatures={selectedFeatures}
          selectedFlows={selectedFlows}
          selectedDiagrams={selectedDiagrams}
          primaryModel={primaryModel}
          onToggleFeature={toggleFeature}
          onToggleFlow={toggleFlow}
          onToggleDiagram={toggleDiagram}
          onSetPrimaryModel={setPrimaryModel}
          onCurate={handleCurate}
          curating={curating}
        />
      )}

      {viewMode === "final" && finalPRD && (
        <FinalView
          prd={finalPRD}
          markdown={finalMarkdown}
          onCopyMarkdown={copyMarkdown}
        />
      )}
    </div>
  );
}
