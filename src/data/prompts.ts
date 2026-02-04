import { Prompt } from "@/types/session";

// Fixed prompt sequence - loaded as data, not hardcoded UI copy
// This structure allows future dynamic loading from backend

export const PROMPTS: Prompt[] = [
  {
    id: "collective-pulse",
    order: 1,
    title: "Collective Pulse",
    description: "What's alive in the room right now? Share a word or phrase that captures the current energy.",
    characterLimit: 150,
  },
  {
    id: "themes-we-named",
    order: 2,
    title: "Themes We Named",
    description: "What theme or pattern emerged from our conversation that feels significant?",
    characterLimit: 200,
  },
  {
    id: "fragments-from-the-room",
    order: 3,
    title: "Fragments from the Room",
    description: "Share a moment, phrase, or insight that stood out to you during this session.",
    characterLimit: 250,
  },
  {
    id: "what-shifted",
    order: 4,
    title: "What Shifted",
    description: "What changed in your thinking or feeling during this session?",
    characterLimit: 200,
  },
  {
    id: "what-carries-forward",
    order: 5,
    title: "What Carries Forward",
    description: "What from this session will stay with you? What do you want to take forward?",
    characterLimit: 200,
  },
];

export function getPromptById(id: string): Prompt | undefined {
  return PROMPTS.find((p) => p.id === id);
}

export function getPromptByIndex(index: number): Prompt | undefined {
  return PROMPTS[index];
}

export function getTotalPrompts(): number {
  return PROMPTS.length;
}
