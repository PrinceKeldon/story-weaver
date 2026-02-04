import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSession } from "@/context/SessionContext";
import { JoinSessionForm } from "@/components/JoinSessionForm";
import { ParticipantView } from "@/components/ParticipantView";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function JoinPage() {
  const [searchParams] = useSearchParams();
  const initialCode = searchParams.get("code") || "";
  const [hasJoined, setHasJoined] = useState(false);
  const { session, currentParticipant } = useSession();

  const handleJoined = () => {
    setHasJoined(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          {!hasJoined && (
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
          )}
          <span className="text-lg font-semibold text-foreground">
            The Story Engine
          </span>
          {hasJoined && session && (
            <span className="ml-auto text-sm text-muted-foreground font-mono">
              #{session.code}
            </span>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="container max-w-5xl mx-auto px-6 py-12">
        {!hasJoined ? (
          <JoinSessionForm onJoined={handleJoined} initialCode={initialCode} />
        ) : (
          <ParticipantView />
        )}
      </main>
    </div>
  );
}
