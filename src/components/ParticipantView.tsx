import { useSession } from "@/context/SessionContext";
import { PromptCard } from "@/components/PromptCard";
import { ResponseInput } from "@/components/ResponseInput";
import { ManifestViewer } from "@/components/ManifestViewer";
import { getTotalPrompts } from "@/data/prompts";
import { Clock, Loader2 } from "lucide-react";

export function ParticipantView() {
  const {
    session,
    currentParticipant,
    getCurrentPrompt,
    submitResponse,
    hasSubmittedPrompt,
    aiManifest,
    manifestStatus,
  } = useSession();

  if (!session || !currentParticipant) {
    return null;
  }

  const currentPrompt = getCurrentPrompt();

  // Session hasn't started yet
  if (session.state === "created") {
    return (
      <div className="max-w-xl mx-auto text-center py-16 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-6">
          <Clock className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-semibold text-foreground mb-3">
          Waiting to Begin
        </h2>
        <p className="text-muted-foreground text-lg">
          The host will start the session shortly. Please wait...
        </p>
        <div className="mt-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-secondary rounded-full">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
            <span className="text-sm text-muted-foreground">Connected</span>
          </div>
        </div>
      </div>
    );
  }

  // Session has ended - show manifest or generating state
  if (session.state === "ended") {
    // Generating state - participants see calm "Forming" message
    if (manifestStatus === "generating") {
      return (
        <div className="max-w-xl mx-auto text-center py-16 animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mx-auto mb-6">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
          <h2 className="text-2xl font-semibold text-foreground mb-3">
            Forming the Manifest
          </h2>
          <p className="text-muted-foreground text-lg">
            The collective insights are being gathered...
          </p>
        </div>
      );
    }

    // Manifest ready - show the unified artifact
    if (aiManifest) {
      return (
        <div className="py-8 animate-fade-in">
          <ManifestViewer manifest={aiManifest} />
        </div>
      );
    }

    // Fallback if something went wrong
    return (
      <div className="max-w-xl mx-auto text-center py-16 animate-fade-in">
        <h2 className="text-2xl font-semibold text-foreground mb-3">
          Session Complete
        </h2>
        <p className="text-muted-foreground text-lg">
          Thank you for participating.
        </p>
      </div>
    );
  }

  // No prompt available (shouldn't happen in live state)
  if (!currentPrompt) {
    return (
      <div className="max-w-xl mx-auto text-center py-16">
        <p className="text-muted-foreground">Loading prompt...</p>
      </div>
    );
  }

  const hasSubmitted = hasSubmittedPrompt(currentPrompt.id);

  const handleSubmit = (content: string) => {
    submitResponse(currentPrompt.id, content);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <PromptCard
        prompt={currentPrompt}
        promptNumber={session.currentPromptIndex + 1}
        totalPrompts={getTotalPrompts()}
      />

      <ResponseInput
        prompt={currentPrompt}
        onSubmit={handleSubmit}
        hasSubmitted={hasSubmitted}
        disabled={session.state !== "live"}
      />
    </div>
  );
}
