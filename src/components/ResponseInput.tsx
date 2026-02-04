import { useState, useCallback } from "react";
import { Prompt } from "@/types/session";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Check, Send } from "lucide-react";

interface ResponseInputProps {
  prompt: Prompt;
  onSubmit: (content: string) => void;
  disabled?: boolean;
  hasSubmitted?: boolean;
}

export function ResponseInput({
  prompt,
  onSubmit,
  disabled = false,
  hasSubmitted = false,
}: ResponseInputProps) {
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const charCount = content.length;
  const charRemaining = prompt.characterLimit - charCount;
  const isOverLimit = charCount > prompt.characterLimit;
  const isEmpty = content.trim().length === 0;

  const handleSubmit = useCallback(async () => {
    if (isEmpty || isOverLimit || disabled) return;

    setIsSubmitting(true);
    // Simulate slight delay for UX
    await new Promise((resolve) => setTimeout(resolve, 300));
    onSubmit(content.trim());
    setContent("");
    setIsSubmitting(false);
  }, [content, isEmpty, isOverLimit, disabled, onSubmit]);

  if (hasSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-primary" />
        </div>
        <p className="text-lg font-medium text-foreground">Response submitted</p>
        <p className="text-muted-foreground mt-1">
          Waiting for the next prompt...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-slide-up">
      <div className="relative">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share your thoughts..."
          disabled={disabled || isSubmitting}
          className={cn(
            "min-h-[140px] resize-none text-lg bg-background border-2 transition-colors",
            "focus:border-primary focus:ring-0",
            isOverLimit && "border-destructive focus:border-destructive"
          )}
        />
      </div>

      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-sm transition-colors",
            isOverLimit ? "text-destructive font-medium" : "text-muted-foreground"
          )}
        >
          {charRemaining} characters remaining
        </span>

        <Button
          onClick={handleSubmit}
          disabled={isEmpty || isOverLimit || disabled || isSubmitting}
          size="lg"
          className="gap-2"
        >
          {isSubmitting ? (
            "Submitting..."
          ) : (
            <>
              Submit
              <Send className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
