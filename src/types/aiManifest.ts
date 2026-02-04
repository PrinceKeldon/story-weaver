// AI-Powered Manifest Types
// Display-only structures - frontend never parses AI configuration

export interface AIManifestSection {
  id: string;
  heading: string;
  items: string[];
}

export interface AIManifest {
  title: string;
  contextLine: string;
  sections: AIManifestSection[];
  closingLine: string;
  generatedAt: Date;
  sessionCode: string;
}

// Internal state - not exposed to participants
// Participants only see "Forming the Manifest" regardless of actual status
export type ManifestGenerationStatus =
  | "idle"
  | "generating"
  | "complete"
  | "complete-with-fallbacks";

// Input structure for manifest generation
export interface ManifestGenerationInput {
  sessionId: string;
  sessionCode: string;
  date: Date;
  submissions: {
    promptId: string;
    promptTitle: string;
    responses: string[];
  }[];
}
