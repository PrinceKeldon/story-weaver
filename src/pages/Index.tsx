import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { PenLine, Users, ArrowRight } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container max-w-5xl mx-auto px-6 py-4">
          <Link to="/" className="text-xl font-semibold text-foreground">
            The Story Engine
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="container max-w-5xl mx-auto px-6">
        <div className="py-20 md:py-32 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground tracking-tight mb-6 animate-slide-up">
            Capture collective wisdom
            <br />
            in real-time
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-fade-in">
            The Story Engine helps facilitators gather anonymous insights from groups
            and transform them into a single, publishable artifact.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
            <Button asChild size="lg" className="gap-2 text-base px-8">
              <Link to="/host">
                <PenLine className="w-5 h-5" />
                Create a Session
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2 text-base px-8">
              <Link to="/join">
                <Users className="w-5 h-5" />
                Join a Session
              </Link>
            </Button>
          </div>
        </div>

        {/* How it works */}
        <section className="py-16 border-t border-border">
          <h2 className="text-2xl font-semibold text-foreground text-center mb-12">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "01",
                title: "Host creates session",
                description:
                  "Create a new session and share the unique code with your group.",
              },
              {
                step: "02",
                title: "Participants respond",
                description:
                  "Anonymous participants answer sequential prompts in real-time.",
              },
              {
                step: "03",
                title: "Manifest generated",
                description:
                  "End the session to generate a beautiful, shareable document.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center mx-auto mb-4">
                  <span className="text-sm font-semibold text-primary">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {item.title}
                </h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Prompts preview */}
        <section className="py-16 border-t border-border">
          <h2 className="text-2xl font-semibold text-foreground text-center mb-4">
            Five structured prompts
          </h2>
          <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
            Each session follows a carefully designed sequence to draw out insights.
          </p>
          <div className="space-y-3 max-w-xl mx-auto">
            {[
              "Collective Pulse",
              "Themes We Named",
              "Fragments from the Room",
              "What Shifted",
              "What Carries Forward",
            ].map((prompt, index) => (
              <div
                key={prompt}
                className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl"
              >
                <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                  {index + 1}
                </span>
                <span className="font-medium text-foreground">{prompt}</span>
                <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto" />
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container max-w-5xl mx-auto px-6 py-8">
          <p className="text-sm text-muted-foreground text-center">
            The Story Engine — Infrastructure for collective insight
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
