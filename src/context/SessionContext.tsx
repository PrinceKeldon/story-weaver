import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import {
  Session,
  SessionState,
  Submission,
  Participant,
  Manifest,
  ManifestSection,
  canTransition,
} from "@/types/session";
import { AIManifest, ManifestGenerationStatus, ManifestGenerationInput } from "@/types/aiManifest";
import { generateManifest } from "@/services/manifestGenerator";
import { PROMPTS, getPromptByIndex, getTotalPrompts } from "@/data/prompts";

// Generate random codes
function generateSessionCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

interface SessionContextValue {
  // Session state
  session: Session | null;
  submissions: Submission[];
  participants: Participant[];
  currentParticipant: Participant | null;
  manifest: Manifest | null;
  
  // AI Manifest state
  aiManifest: AIManifest | null;
  manifestStatus: ManifestGenerationStatus;

  // Host actions
  createSession: () => Session;
  startSession: () => boolean;
  advancePrompt: () => boolean;
  endSession: () => boolean;

  // Participant actions
  joinSession: (code: string) => Participant | null;
  submitResponse: (promptId: string, content: string) => boolean;
  hasSubmittedPrompt: (promptId: string) => boolean;

  // Queries
  getCurrentPrompt: () => ReturnType<typeof getPromptByIndex>;
  getSubmissionCount: (promptId: string) => number;
  getSessionByCode: (code: string) => Session | null;
  generateManifestFromSubmissions: () => Manifest | null;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  
  // AI Manifest state
  const [aiManifest, setAiManifest] = useState<AIManifest | null>(null);
  const [manifestStatus, setManifestStatus] = useState<ManifestGenerationStatus>("idle");

  // Host: Create new session
  const createSession = useCallback((): Session => {
    const newSession: Session = {
      id: generateId(),
      code: generateSessionCode(),
      state: "created",
      currentPromptIndex: 0,
      createdAt: new Date(),
    };
    setSession(newSession);
    setSubmissions([]);
    setParticipants([]);
    setManifest(null);
    setAiManifest(null);
    setManifestStatus("idle");
    return newSession;
  }, []);

  // Host: Transition session state
  const transitionState = useCallback(
    (newState: SessionState): boolean => {
      if (!session) return false;
      if (!canTransition(session.state, newState)) return false;

      setSession((prev) => {
        if (!prev) return prev;
        const updates: Partial<Session> = { state: newState };
        if (newState === "live") updates.startedAt = new Date();
        if (newState === "ended") updates.endedAt = new Date();
        return { ...prev, ...updates };
      });
      return true;
    },
    [session]
  );

  const startSession = useCallback(() => transitionState("live"), [transitionState]);
  
  // Generate AI manifest from current submissions
  const generateAIManifest = useCallback(async () => {
    if (!session) return;
    
    setManifestStatus("generating");
    
    const input: ManifestGenerationInput = {
      sessionId: session.id,
      sessionCode: session.code,
      date: session.createdAt,
      submissions: PROMPTS.map((prompt) => ({
        promptId: prompt.id,
        promptTitle: prompt.title,
        responses: submissions
          .filter((s) => s.promptId === prompt.id)
          .map((s) => s.content),
      })),
    };
    
    try {
      const generated = await generateManifest(input);
      setAiManifest(generated);
      
      // Check if any sections used fallback
      const hasAllContent = generated.sections.every(
        (section) => section.items.length > 1 || !section.items[0]?.includes("held")
      );
      setManifestStatus(hasAllContent ? "complete" : "complete-with-fallbacks");
    } catch (error) {
      console.error("AI Manifest generation failed:", error);
      setManifestStatus("complete-with-fallbacks");
    }
  }, [session, submissions]);
  
  const endSession = useCallback(() => {
    const success = transitionState("ended");
    if (success) {
      // Auto-generate raw manifest
      const generatedManifest = generateManifestInternal();
      setManifest(generatedManifest);
      
      // Trigger AI manifest generation
      generateAIManifest();
    }
    return success;
  }, [transitionState, generateAIManifest]);

  // Host: Advance to next prompt
  const advancePrompt = useCallback((): boolean => {
    if (!session || session.state !== "live") return false;
    if (session.currentPromptIndex >= getTotalPrompts() - 1) return false;

    setSession((prev) => {
      if (!prev) return prev;
      return { ...prev, currentPromptIndex: prev.currentPromptIndex + 1 };
    });
    return true;
  }, [session]);

  // Participant: Join session
  const joinSession = useCallback(
    (code: string): Participant | null => {
      if (!session || session.code !== code.toUpperCase()) return null;
      if (session.state === "ended") return null;

      const newParticipant: Participant = {
        id: generateId(),
        sessionId: session.id,
        joinedAt: new Date(),
        submittedPromptIds: [],
      };
      setParticipants((prev) => [...prev, newParticipant]);
      setCurrentParticipant(newParticipant);
      return newParticipant;
    },
    [session]
  );

  // Participant: Submit response
  const submitResponse = useCallback(
    (promptId: string, content: string): boolean => {
      if (!session || !currentParticipant) return false;
      if (session.state !== "live") return false;
      if (currentParticipant.submittedPromptIds.includes(promptId)) return false;

      const prompt = PROMPTS.find((p) => p.id === promptId);
      if (!prompt || content.length > prompt.characterLimit) return false;

      const submission: Submission = {
        id: generateId(),
        promptId,
        participantId: currentParticipant.id,
        content: content.trim(),
        submittedAt: new Date(),
      };

      setSubmissions((prev) => [...prev, submission]);
      setCurrentParticipant((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          submittedPromptIds: [...prev.submittedPromptIds, promptId],
        };
      });
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === currentParticipant.id
            ? { ...p, submittedPromptIds: [...p.submittedPromptIds, promptId] }
            : p
        )
      );
      return true;
    },
    [session, currentParticipant]
  );

  // Check if current participant has submitted
  const hasSubmittedPrompt = useCallback(
    (promptId: string): boolean => {
      return currentParticipant?.submittedPromptIds.includes(promptId) ?? false;
    },
    [currentParticipant]
  );

  // Get current prompt
  const getCurrentPrompt = useCallback(() => {
    if (!session) return undefined;
    return getPromptByIndex(session.currentPromptIndex);
  }, [session]);

  // Get submission count for a prompt
  const getSubmissionCount = useCallback(
    (promptId: string): number => {
      return submissions.filter((s) => s.promptId === promptId).length;
    },
    [submissions]
  );

  // Get session by code (for join validation)
  const getSessionByCode = useCallback(
    (code: string): Session | null => {
      if (session?.code === code.toUpperCase()) return session;
      return null;
    },
    [session]
  );

  // Generate manifest from submissions
  const generateManifestInternal = useCallback((): Manifest | null => {
    if (!session) return null;

    const sections: ManifestSection[] = PROMPTS.map((prompt) => ({
      promptId: prompt.id,
      promptTitle: prompt.title,
      submissions: submissions
        .filter((s) => s.promptId === prompt.id)
        .map((s) => s.content),
    }));

    return {
      sessionId: session.id,
      sessionCode: session.code,
      generatedAt: new Date(),
      sections,
    };
  }, [session, submissions]);

  const generateManifestFromSubmissions = useCallback((): Manifest | null => {
    const generated = generateManifestInternal();
    setManifest(generated);
    return generated;
  }, [generateManifestInternal]);

  const value: SessionContextValue = {
    session,
    submissions,
    participants,
    currentParticipant,
    manifest,
    aiManifest,
    manifestStatus,
    createSession,
    startSession,
    advancePrompt,
    endSession,
    joinSession,
    submitResponse,
    hasSubmittedPrompt,
    getCurrentPrompt,
    getSubmissionCount,
    getSessionByCode,
    generateManifestFromSubmissions,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
