import { useSession } from "@/context/SessionContext";
import { Button } from "@/components/ui/button";
import { SessionStatusBadge } from "@/components/SessionStatusBadge";
import { PROMPTS, getTotalPrompts } from "@/data/prompts";
import { Play, ChevronRight, Square, Users, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

interface HostConsoleProps {
  onSessionEnd?: () => void;
}

export function HostConsole({ onSessionEnd }: HostConsoleProps) {
  const {
    session,
    participants,
    startSession,
    advancePrompt,
    endSession,
    getSubmissionCount,
    getCurrentPrompt,
  } = useSession();

  if (!session) return null;

  const currentPrompt = getCurrentPrompt();
  const isLastPrompt = session.currentPromptIndex >= getTotalPrompts() - 1;

  const handleStart = () => {
    startSession();
  };

  const handleAdvance = () => {
    advancePrompt();
  };

  const handleEnd = () => {
    endSession();
    onSessionEnd?.();
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-semibold text-foreground">
              Host Console
            </h1>
            <SessionStatusBadge state={session.state} />
          </div>
          <div className="flex items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Hash className="w-4 h-4" />
              <span className="font-mono">{session.code}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>{participants.length} joined</span>
            </span>
          </div>
        </div>
      </div>

      {/* Join link display */}
      {session.state !== "ended" && (
        <div className="bg-secondary/50 rounded-xl p-6 border border-border">
          <p className="text-sm text-muted-foreground mb-2">
            Share this code with participants
          </p>
          <p className="text-4xl font-mono font-semibold tracking-widest text-foreground">
            {session.code}
          </p>
        </div>
      )}

      {/* Session controls */}
      {session.state === "created" && (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            When you're ready, start the session to begin collecting responses.
          </p>
          <Button onClick={handleStart} size="lg" className="gap-2">
            <Play className="w-4 h-4" />
            Start Session
          </Button>
        </div>
      )}

      {session.state === "live" && (
        <div className="space-y-6">
          {/* Current prompt display */}
          {currentPrompt && (
            <div className="bg-card border border-border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-muted-foreground">
                  Current Prompt ({session.currentPromptIndex + 1} of {getTotalPrompts()})
                </span>
                <span className="text-sm text-primary font-medium">
                  {getSubmissionCount(currentPrompt.id)} responses
                </span>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                {currentPrompt.title}
              </h3>
              <p className="text-muted-foreground">{currentPrompt.description}</p>
            </div>
          )}

          {/* Prompt list */}
          <div className="space-y-2">
            {PROMPTS.map((prompt, index) => {
              const isCurrent = index === session.currentPromptIndex;
              const isPast = index < session.currentPromptIndex;
              const submissions = getSubmissionCount(prompt.id);

              return (
                <div
                  key={prompt.id}
                  className={cn(
                    "flex items-center justify-between px-4 py-3 rounded-lg border transition-colors",
                    isCurrent && "bg-accent border-primary/30",
                    isPast && "bg-muted/50 border-border",
                    !isCurrent && !isPast && "bg-background border-border opacity-60"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                        isCurrent && "bg-primary text-primary-foreground",
                        isPast && "bg-muted-foreground/20 text-muted-foreground",
                        !isCurrent && !isPast && "bg-muted text-muted-foreground"
                      )}
                    >
                      {index + 1}
                    </span>
                    <span
                      className={cn(
                        "font-medium",
                        isCurrent && "text-foreground",
                        !isCurrent && "text-muted-foreground"
                      )}
                    >
                      {prompt.title}
                    </span>
                  </div>
                  {(isCurrent || isPast) && (
                    <span className="text-sm text-muted-foreground">
                      {submissions} {submissions === 1 ? "response" : "responses"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            {!isLastPrompt ? (
              <Button onClick={handleAdvance} size="lg" className="gap-2">
                Next Prompt
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button onClick={handleEnd} size="lg" className="gap-2">
                End Session
                <Square className="w-4 h-4" />
              </Button>
            )}

            {!isLastPrompt && (
              <Button onClick={handleEnd} variant="outline" size="lg" className="gap-2">
                <Square className="w-4 h-4" />
                End Early
              </Button>
            )}
          </div>
        </div>
      )}

      {session.state === "ended" && (
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">
            This session has ended. View the generated manifest.
          </p>
        </div>
      )}
    </div>
  );
}
