import { Prompt } from "@/types/session";
import { cn } from "@/lib/utils";

interface PromptCardProps {
  prompt: Prompt;
  promptNumber: number;
  totalPrompts: number;
  className?: string;
}

export function PromptCard({
  prompt,
  promptNumber,
  totalPrompts,
  className,
}: PromptCardProps) {
  return (
    <div className={cn("prompt-card animate-slide-up", className)}>
      {/* Progress indicator */}
      <div className="flex items-center gap-3 mb-8">
        <span className="text-sm font-medium text-muted-foreground">
          {promptNumber} of {totalPrompts}
        </span>
        <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500 ease-out rounded-full"
            style={{ width: `${(promptNumber / totalPrompts) * 100}%` }}
          />
        </div>
      </div>

      {/* Prompt content */}
      <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">
        {prompt.title}
      </h2>
      <p className="text-lg text-muted-foreground leading-relaxed">
        {prompt.description}
      </p>
    </div>
  );
}
