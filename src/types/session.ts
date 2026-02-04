// Session and Prompt Types for The Story Engine
// Designed for future backend integration - all data structures are serializable

export type SessionState = "created" | "live" | "ended";

export interface Prompt {
  id: string;
  order: number;
  title: string;
  description: string;
  characterLimit: number;
}

export interface Submission {
  id: string;
  promptId: string;
  participantId: string;
  content: string;
  submittedAt: Date;
}

export interface Session {
  id: string;
  code: string; // 6-character join code
  state: SessionState;
  currentPromptIndex: number;
  createdAt: Date;
  startedAt?: Date;
  endedAt?: Date;
}

export interface Participant {
  id: string;
  sessionId: string;
  joinedAt: Date;
  submittedPromptIds: string[];
}

// Manifest structure for final output
export interface ManifestSection {
  promptId: string;
  promptTitle: string;
  submissions: string[];
}

export interface Manifest {
  sessionId: string;
  sessionCode: string;
  generatedAt: Date;
  sections: ManifestSection[];
}

// Valid state transitions (for future validation)
export const VALID_TRANSITIONS: Record<SessionState, SessionState[]> = {
  created: ["live"],
  live: ["ended"],
  ended: [],
};

export function canTransition(
  from: SessionState,
  to: SessionState
): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}
