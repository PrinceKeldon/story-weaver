

# AI-Powered Manifest Generation (Revised)

## Guiding Principle

**If the final Manifest does not look intentional, complete, and publishable, the system has failed — regardless of AI success.**

This rule governs every implementation decision below.

---

## What This Plan Achieves

When a host ends a session, the system will automatically generate a polished "Live Session Manifest" that:
- Transforms raw participant submissions into refined, publishable content
- Presents as a unified artifact with no visible seams between sections
- Handles partial failures gracefully without exposing technical details
- Always produces something that looks intentional and complete

---

## Key Architectural Corrections Applied

### 1. Backend Owns AI Configuration

The `ai_prompt_config.json` lives exclusively on the backend. The frontend never parses, interprets, or validates AI prompts. It simply:
- Sends raw submissions + session metadata to the Edge Function
- Receives a complete, ready-to-display manifest

### 2. Swappable AI Provider

The Edge Function abstracts AI calls behind a provider-agnostic interface. Currently uses Lovable AI (already configured), but can switch to any provider without frontend changes.

### 3. Unified Artifact Presentation

The manifest displays AI-curated content only. Raw submissions are internal scaffolding, never shown. No visual distinction or "AI generated" labels appear.

### 4. Participant-Friendly States

Participants see only: **"Forming the Manifest"** — never generation progress, errors, or technical status. The host console may show additional detail.

### 5. Graceful Fallback Rules

When AI fails or submissions are sparse:
- Use predefined neutral phrases (e.g., "The room held silence here.")
- Maintain layout integrity
- Never dump unstructured raw text

### 6. Resilient Section Processing

Each section processes independently with:
- Timeout protection (30 seconds per section)
- Limited retry (1 retry on failure)
- Partial success is acceptable

---

## User Experience Flow

### For Participants

1. Host clicks "End Session"
2. Participant sees: "Forming the Manifest" (calm, neutral)
3. When ready: Full manifest appears, polished and complete
4. No loading bars, no error states, no technical language

### For Host

1. Clicks "End Session"
2. Sees: "Generating manifest..." with optional section progress
3. Can view manifest when ready, even if some sections used fallback
4. Never blocked from viewing the final artifact

---

## Technical Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend                                  │
│  ┌─────────────────┐    ┌──────────────────────────────────┐    │
│  │  Host Console   │    │     Participant View             │    │
│  │  - End Session  │    │     - "Forming the Manifest"     │    │
│  │  - View status  │    │     - Final artifact display     │    │
│  └────────┬────────┘    └──────────────────────────────────┘    │
│           │                                                      │
│  ┌────────┴────────────────────────────────────────────────┐    │
│  │              SessionContext                              │    │
│  │  - Sends: raw submissions + session metadata             │    │
│  │  - Receives: complete AIManifest object                  │    │
│  └────────┬─────────────────────────────────────────────────┘    │
└───────────┼──────────────────────────────────────────────────────┘
            │ HTTPS POST
            ▼
┌───────────────────────────────────────────────────────────────────┐
│                    Edge Function: generate-manifest               │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │  1. Load ai_prompt_config.json                              │ │
│  │  2. Map submissions to section input_keys                   │ │
│  │  3. For each section:                                       │ │
│  │     - Build prompt from config                              │ │
│  │     - Call AI provider (with timeout + retry)               │ │
│  │     - Validate against output_constraints                   │ │
│  │     - On failure: use predefined fallback                   │ │
│  │  4. Assemble complete manifest                              │ │
│  │  5. Return unified JSON                                     │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                              │                                    │
│                              ▼                                    │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │              AI Provider Abstraction                        │ │
│  │  ┌─────────────────────────────────────────────────────┐   │ │
│  │  │  generateSection(sectionConfig, inputs): string[]   │   │ │
│  │  └─────────────────────────────────────────────────────┘   │ │
│  │              │                                              │ │
│  │              ▼                                              │ │
│  │  ┌─────────────────┐  ┌─────────────────┐                  │ │
│  │  │  Lovable AI     │  │  Future: OpenAI │  (swappable)     │ │
│  │  │  (current)      │  │  Perplexity etc │                  │ │
│  │  └─────────────────┘  └─────────────────┘                  │ │
│  └─────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────┘
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `supabase/config.toml` | Edge function configuration |
| `supabase/functions/generate-manifest/index.ts` | Main edge function with AI logic |
| `src/types/aiManifest.ts` | Frontend types for AI manifest (display only) |
| `src/hooks/useManifestGeneration.ts` | Hook to trigger generation and track state |

## Files to Modify

| File | Changes |
|------|---------|
| `src/context/SessionContext.tsx` | Add AI manifest generation on session end |
| `src/components/ManifestViewer.tsx` | Display AI manifest structure with fallbacks |
| `src/components/ParticipantView.tsx` | Show "Forming the Manifest" state |
| `src/pages/Host.tsx` | Handle generation state and transitions |

---

## Technical Details

### Edge Function: generate-manifest

**Input payload:**
```typescript
{
  sessionId: string;
  sessionCode: string;
  sessionIntention?: string; // future enhancement
  location?: string;
  date: string;
  submissions: {
    promptId: string;
    promptTitle: string;
    responses: string[];
  }[];
}
```

**Output payload:**
```typescript
{
  success: true;
  manifest: {
    title: string;
    contextLine: string;
    sections: {
      id: string;
      heading: string;
      items: string[];
    }[];
    closingLine: string;
    generatedAt: string;
  };
}
```

### AI Provider Abstraction

```typescript
interface AIProvider {
  generateSection(
    systemPrompt: string,
    userPrompt: string,
    inputs: string[],
    constraints: OutputConstraints
  ): Promise<string[]>;
}

// Initial implementation uses Lovable AI
// Can be swapped to any OpenAI-compatible API
```

### Section Processing with Resilience

```typescript
async function processSection(section, inputs): Promise<SectionResult> {
  const timeout = 30000; // 30 seconds
  const maxRetries = 1;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await Promise.race([
        aiProvider.generateSection(...),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('timeout')), timeout)
        )
      ]);
      return { success: true, items: result };
    } catch (error) {
      if (attempt === maxRetries) {
        return { success: false, items: getFallbackContent(section.id) };
      }
    }
  }
}
```

### Predefined Fallback Content

```typescript
const FALLBACK_CONTENT = {
  collective_pulse: ["The room held its breath here."],
  themes_named: ["Themes emerged but remained unspoken."],
  fragments: ["Fragments gathered, waiting to be named."],
  what_shifted: ["Something shifted, though words did not capture it."],
  carry_forward: ["We carry forward what the room could not say."],
  closing_line: "We were here together."
};
```

### Frontend Types (Display Only)

```typescript
// src/types/aiManifest.ts
export interface AIManifest {
  title: string;
  contextLine: string;
  sections: AIManifestSection[];
  closingLine: string;
  generatedAt: Date;
  sessionCode: string;
}

export interface AIManifestSection {
  id: string;
  heading: string;
  items: string[];
}

// Internal state - not exposed to participants
export type ManifestGenerationStatus = 
  | "idle" 
  | "generating" 
  | "complete" 
  | "complete-with-fallbacks";
```

### Manifest Viewer Updates

The component will:
- Display the unified artifact structure (title, context, sections, closing)
- Use consistent typography throughout
- Show no indicators of which content is AI-refined vs fallback
- Handle the "generating" state with a calm, minimal loader

---

## Implementation Sequence

1. **Create Supabase config and Edge Function structure**
   - Set up `supabase/config.toml`
   - Create `generate-manifest/index.ts` with CORS, error handling

2. **Implement AI provider abstraction**
   - Create `AIProvider` interface inside edge function
   - Implement Lovable AI provider using existing `LOVABLE_API_KEY`
   - Add timeout and retry logic

3. **Build section processor**
   - Load `ai_prompt_config.json` at runtime
   - Map prompt IDs to config sections
   - Process each section with resilience
   - Assemble complete manifest

4. **Create frontend types**
   - Add `src/types/aiManifest.ts`
   - Define display-only structures

5. **Add generation hook**
   - Create `useManifestGeneration.ts`
   - Handle API call and state management
   - Expose only what UI needs

6. **Update SessionContext**
   - Trigger generation when session ends
   - Store AI manifest alongside raw manifest
   - Provide manifest to components

7. **Enhance ManifestViewer**
   - New layout for AI manifest structure
   - Title, context line, sections, closing line
   - Generating state display

8. **Update participant and host views**
   - ParticipantView: "Forming the Manifest" state
   - Host page: generation feedback and transitions

---

## Success Criteria

The implementation succeeds when:

- A session with 5+ submissions produces a polished, readable manifest
- A session with sparse submissions still produces a complete-looking artifact
- AI failures result in graceful fallback, not errors
- Participants never see technical states or error messages
- The manifest reads as a unified document, not assembled parts
- Switching AI providers requires only edge function changes

