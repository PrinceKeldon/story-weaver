import { useParams, Link } from "react-router-dom";
import { useSession } from "@/context/SessionContext";
import { ManifestViewer } from "@/components/ManifestViewer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileX } from "lucide-react";

export default function ManifestPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { aiManifest, manifestStatus, session } = useSession();

  // Check if we have a manifest for this session
  const hasManifest = aiManifest && session?.id === sessionId;
  const isGenerating = manifestStatus === "generating";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/">
              <ArrowLeft className="w-5 h-5" />
            </Link>
          </Button>
          <span className="text-lg font-semibold text-foreground">
            The Story Engine
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="container max-w-5xl mx-auto px-6 py-12">
        {hasManifest || isGenerating ? (
          <div className="animate-fade-in">
            <ManifestViewer manifest={aiManifest} isGenerating={isGenerating} />
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-16 animate-fade-in">
            <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-6">
              <FileX className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-3">
              Manifest Not Found
            </h1>
            <p className="text-muted-foreground mb-8">
              This manifest doesn't exist or the session hasn't ended yet.
            </p>
            <Button asChild>
              <Link to="/">Return Home</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
