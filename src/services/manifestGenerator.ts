// Local Manifest Generator
// Curates submissions into a publishable artifact
// Architecture ready for backend AI swap - same input/output contract

import { AIManifest, AIManifestSection, ManifestGenerationInput } from "@/types/aiManifest";

// Predefined fallback content - ensures manifest always looks intentional
const FALLBACK_CONTENT: Record<string, string[]> = {
  "collective-pulse": ["The room held its breath here."],
  "themes-we-named": ["Themes emerged but remained unspoken."],
  "fragments-from-the-room": ["Fragments gathered, waiting to be named."],
  "what-shifted": ["Something shifted, though words did not capture it."],
  "what-carries-forward": ["We carry forward what the room could not say."],
};

// Section configuration matching ai_prompt_config.json structure
const SECTION_CONFIG: Record<string, { minItems: number; maxItems: number; heading: string }> = {
  "collective-pulse": { minItems: 5, maxItems: 7, heading: "Collective Pulse" },
  "themes-we-named": { minItems: 4, maxItems: 6, heading: "Themes We Named" },
  "fragments-from-the-room": { minItems: 8, maxItems: 12, heading: "Fragments from the Room" },
  "what-shifted": { minItems: 3, maxItems: 5, heading: "What Shifted" },
  "what-carries-forward": { minItems: 3, maxItems: 5, heading: "What Carries Forward" },
};

// Curate items: deduplicate, select representative samples within constraints
function curateItems(responses: string[], minItems: number, maxItems: number): string[] {
  if (responses.length === 0) {
    return [];
  }

  // Remove duplicates and empty entries
  const unique = [...new Set(responses.filter((r) => r.trim().length > 0))];

  // If we have enough, select a diverse sample
  if (unique.length > maxItems) {
    // Take evenly distributed samples to capture range of voices
    const step = unique.length / maxItems;
    return Array.from({ length: maxItems }, (_, i) => 
      unique[Math.floor(i * step)]
    );
  }

  return unique;
}

// Generate a title from the collective pulse and themes
function generateTitle(input: ManifestGenerationInput): string {
  const pulseSubmission = input.submissions.find((s) => s.promptId === "collective-pulse");
  const themesSubmission = input.submissions.find((s) => s.promptId === "themes-we-named");
  
  // Try to extract a compelling phrase from submissions
  const allResponses = [
    ...(pulseSubmission?.responses || []),
    ...(themesSubmission?.responses || []),
  ].filter((r) => r.length > 10 && r.length < 50);

  if (allResponses.length > 0) {
    // Pick a representative response as inspiration
    const seed = allResponses[Math.floor(allResponses.length / 2)];
    // Extract key words (simple approach - first few meaningful words)
    const words = seed.split(/\s+/).slice(0, 5).join(" ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  // Fallback title
  const formattedDate = input.date.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  return `Gathering of ${formattedDate}`;
}

// Generate context line
function generateContextLine(input: ManifestGenerationInput): string {
  const formattedDate = input.date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  
  const participantCount = new Set(
    input.submissions.flatMap((s) => s.responses)
  ).size;

  if (participantCount > 1) {
    return `A collective gathering on ${formattedDate}.`;
  }
  
  return `A session held on ${formattedDate}.`;
}

// Generate closing line from carry-forward submissions
function generateClosingLine(input: ManifestGenerationInput): string {
  const carryForward = input.submissions.find((s) => s.promptId === "what-carries-forward");
  
  if (carryForward && carryForward.responses.length > 0) {
    // Find a short, declarative response
    const candidates = carryForward.responses.filter((r) => r.length > 20 && r.length < 100);
    if (candidates.length > 0) {
      const selected = candidates[0];
      // Transform to collective voice if needed
      if (!selected.toLowerCase().startsWith("we")) {
        return `We ${selected.toLowerCase().replace(/^i\s+/, "")}`;
      }
      return selected;
    }
  }

  return "We were here together.";
}

// Process a single section with fallback
function processSection(
  promptId: string,
  responses: string[],
  config: { minItems: number; maxItems: number; heading: string }
): AIManifestSection {
  const curated = curateItems(responses, config.minItems, config.maxItems);
  
  // Use fallback if we don't have enough content
  const items = curated.length > 0 ? curated : (FALLBACK_CONTENT[promptId] || ["—"]);
  
  return {
    id: promptId,
    heading: config.heading,
    items,
  };
}

// Main generation function - simulates async for future backend compatibility
export async function generateManifest(input: ManifestGenerationInput): Promise<AIManifest> {
  // Simulate generation time for UX (and future async backend call)
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // Process each section in order
  const sections: AIManifestSection[] = [];
  
  const orderedPromptIds = [
    "collective-pulse",
    "themes-we-named",
    "fragments-from-the-room",
    "what-shifted",
    "what-carries-forward",
  ];

  for (const promptId of orderedPromptIds) {
    const config = SECTION_CONFIG[promptId];
    if (!config) continue;

    const submission = input.submissions.find((s) => s.promptId === promptId);
    const responses = submission?.responses || [];

    sections.push(processSection(promptId, responses, config));
  }

  return {
    title: generateTitle(input),
    contextLine: generateContextLine(input),
    sections,
    closingLine: generateClosingLine(input),
    generatedAt: new Date(),
    sessionCode: input.sessionCode,
  };
}
