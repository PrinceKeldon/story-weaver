import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/SessionContext";
import { ArrowRight, Users } from "lucide-react";

interface JoinSessionFormProps {
  onJoined: () => void;
  initialCode?: string;
}

export function JoinSessionForm({ onJoined, initialCode = "" }: JoinSessionFormProps) {
  const [code, setCode] = useState(initialCode.toUpperCase());
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const { joinSession, getSessionByCode } = useSession();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const normalizedCode = code.toUpperCase().trim();
    if (normalizedCode.length !== 6) {
      setError("Please enter a 6-character session code");
      return;
    }

    setIsJoining(true);
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 400));

    const session = getSessionByCode(normalizedCode);
    if (!session) {
      setError("Session not found. Please check the code and try again.");
      setIsJoining(false);
      return;
    }

    if (session.state === "ended") {
      setError("This session has ended.");
      setIsJoining(false);
      return;
    }

    const participant = joinSession(normalizedCode);
    if (participant) {
      onJoined();
    } else {
      setError("Unable to join session. Please try again.");
    }
    setIsJoining(false);
  };

  const handleCodeChange = (value: string) => {
    // Only allow alphanumeric, convert to uppercase
    const cleaned = value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 6);
    setCode(cleaned);
    setError("");
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground mb-2">
          Join a Session
        </h1>
        <p className="text-muted-foreground">
          Enter the 6-character code to participate
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Input
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            placeholder="ABC123"
            className="text-center text-2xl font-mono tracking-widest h-14 uppercase"
            maxLength={6}
            autoFocus
          />
          {error && (
            <p className="text-destructive text-sm mt-2 text-center">{error}</p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full gap-2"
          disabled={code.length !== 6 || isJoining}
        >
          {isJoining ? (
            "Joining..."
          ) : (
            <>
              Join Session
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
