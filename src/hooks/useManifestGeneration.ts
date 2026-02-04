import { useState, useCallback } from "react";
import { AIManifest, ManifestGenerationInput, ManifestGenerationStatus } from "@/types/aiManifest";
import { generateManifest } from "@/services/manifestGenerator";

interface UseManifestGenerationReturn {
  aiManifest: AIManifest | null;
  status: ManifestGenerationStatus;
  generate: (input: ManifestGenerationInput) => Promise<AIManifest | null>;
  reset: () => void;
}

export function useManifestGeneration(): UseManifestGenerationReturn {
  const [aiManifest, setAiManifest] = useState<AIManifest | null>(null);
  const [status, setStatus] = useState<ManifestGenerationStatus>("idle");

  const generate = useCallback(async (input: ManifestGenerationInput): Promise<AIManifest | null> => {
    setStatus("generating");

    try {
      const manifest = await generateManifest(input);
      
      // Check if any sections used fallback (sparse input)
      const hasAllContent = manifest.sections.every(
        (section) => section.items.length > 1 || !section.items[0]?.includes("held")
      );
      
      setAiManifest(manifest);
      setStatus(hasAllContent ? "complete" : "complete-with-fallbacks");
      
      return manifest;
    } catch (error) {
      console.error("Manifest generation failed:", error);
      setStatus("complete-with-fallbacks");
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    setAiManifest(null);
    setStatus("idle");
  }, []);

  return {
    aiManifest,
    status,
    generate,
    reset,
  };
}
