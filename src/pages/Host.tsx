import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSession } from "@/context/SessionContext";
import { HostConsole } from "@/components/HostConsole";
import { ManifestViewer } from "@/components/ManifestViewer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Plus, Copy, Check } from "lucide-react";

type HostView = "create" | "console" | "manifest";

export default function HostPage() {
  const [view, setView] = useState<HostView>("create");
  const [copied, setCopied] = useState(false);
  const { session, aiManifest, manifestStatus, createSession } = useSession();
  const navigate = useNavigate();

  const handleCreateSession = () => {
    createSession();
    setView("console");
  };

  const handleSessionEnd = () => {
    setView("manifest");
  };

  const copySessionCode = async () => {
    if (session?.code) {
      await navigator.clipboard.writeText(session.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <span className="text-lg font-semibold text-foreground">
              The Story Engine
            </span>
          </div>

          {session && view === "console" && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={copySessionCode}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Code
                </>
              )}
            </Button>
          )}

          {session && session.state === "ended" && view === "console" && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setView("manifest")}
            >
              <FileText className="w-4 h-4" />
              View Manifest
            </Button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="container max-w-5xl mx-auto px-6 py-12">
        {/* Create session view */}
        {view === "create" && (
          <div className="max-w-md mx-auto text-center py-16 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-accent flex items-center justify-center mx-auto mb-6">
              <Plus className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-3">
              Create a New Session
            </h1>
            <p className="text-muted-foreground mb-8">
              Start a new session to collect responses from your group. You'll
              receive a unique code to share with participants.
            </p>
            <Button onClick={handleCreateSession} size="lg" className="gap-2">
              Create Session
            </Button>
          </div>
        )}

        {/* Console view */}
        {view === "console" && session && (
          <HostConsole onSessionEnd={handleSessionEnd} />
        )}

        {/* Manifest view */}
        {view === "manifest" && (
          <div className="py-8 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={() => setView("console")}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Console
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  setView("create");
                }}
              >
                <Plus className="w-4 h-4" />
                New Session
              </Button>
            </div>
            <ManifestViewer 
              manifest={aiManifest} 
              isGenerating={manifestStatus === "generating"} 
            />
          </div>
        )}
      </main>
    </div>
  );
}
