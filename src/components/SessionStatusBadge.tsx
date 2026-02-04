import { SessionState } from "@/types/session";
import { cn } from "@/lib/utils";

interface SessionStatusBadgeProps {
  state: SessionState;
  className?: string;
  showPulse?: boolean;
}

const stateConfig: Record<SessionState, { label: string; className: string }> = {
  created: {
    label: "Ready",
    className: "status-created",
  },
  live: {
    label: "Live",
    className: "status-live",
  },
  ended: {
    label: "Ended",
    className: "status-ended",
  },
};

export function SessionStatusBadge({
  state,
  className,
  showPulse = true,
}: SessionStatusBadgeProps) {
  const config = stateConfig[state];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full border",
        config.className,
        className
      )}
    >
      {state === "live" && showPulse && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
        </span>
      )}
      {config.label}
    </span>
  );
}
