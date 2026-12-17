/**
 * ============================================================================
 * FILE 1 OF 4: generative-ui.models.ts (THE "MENU" / DATA CONTRACTS)
 * ============================================================================
 *
 * PLAIN-ENGLISH SUMMARY:
 * Normally, an AI chatbot replies with plain text (a paragraph of words).
 * In "Generative UI", the AI replies with a structured JSON "recipe" that tells
 * Angular WHICH visual components to show on screen (cards, charts, tables,
 * or approval buttons) and WHAT data to put inside them.
 *
 * Think of this file as a Restaurant Menu:
 *   - The AI is only allowed to order UI widgets listed on this menu (`UiBlockType`).
 *   - Because the AI cannot invent random HTML/JavaScript, the app stays 100% safe,
 *     styled consistently, and type-checked by TypeScript!
 * ============================================================================
 */

/**
 * THE 4 STEPS OF AN "AGENTIC LOOP" (also called a ReAct Loop: Reason + Act):
 * 1. 'thought'      -> The AI figures out what the user wants ("User wants HN news").
 * 2. 'tool_call'    -> The AI calls a real API/function ("Fetch stories from Hacker News API").
 * 3. 'observation'  -> The AI reads the API response ("Got 4 stories with 945 total points").
 * 4. 'ui_synthesis' -> The AI picks the best UI widgets to display those results!
 */
export type AgentStepPhase = 'thought' | 'tool_call' | 'observation' | 'ui_synthesis';

/** One step shown in the dark "Agentic ReAct Loop" progress box on screen. */
export interface AgentTraceStep {
  id: string;
  phase: AgentStepPhase;
  label: string;
  detail: string;
  toolName?: string;
  latencyMs: number;
  status: 'running' | 'done';
}

/**
 * COMPONENT CATALOG ALLOWLIST:
 * These are the ONLY 6 Angular UI widgets the AI is allowed to generate.
 * `DynamicUiRendererComponent` uses `@switch (block.type)` to render each one.
 */
export type UiBlockType =
  | 'insight-banner'    // Colored top callout box (Info / Warning / Success)
  | 'stat-grid'         // Row of big KPI metric numbers (e.g., "390 ms", "+18%")
  | 'bar-chart'         // Horizontal visual comparison bars
  | 'story-cards'       // Clickable Hacker News article cards
  | 'comparison-table'  // Structured rows & columns comparison matrix
  | 'hitl-approval';    // "Human-in-the-Loop" Approve / Reject buttons for risky actions

/** Widget 1: Colored summary banner at the top of an AI response. */
export interface InsightBannerBlock {
  id: string;
  type: 'insight-banner';
  severity: 'info' | 'success' | 'warning';
  badge: string;
  title: string;
  summary: string;
}

export interface StatMetricItem {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'neutral';
}

/** Widget 2: Grid of 2-4 big KPI metric tiles. */
export interface StatGridBlock {
  id: string;
  type: 'stat-grid';
  title: string;
  metrics: StatMetricItem[];
}

export interface BarChartItem {
  label: string;
  value: number;
  maxValue: number;
  unit: string;
  accent?: 'indigo' | 'emerald' | 'amber' | 'rose';
}

/** Widget 3: Horizontal bar chart for comparing numbers visually. */
export interface BarChartBlock {
  id: string;
  type: 'bar-chart';
  title: string;
  subtitle: string;
  bars: BarChartItem[];
}

export interface StoryCardItem {
  objectID: string;
  title: string;
  url: string;
  author: string;
  points: number;
  numComments: number;
  tag: string;
  bookmarked?: boolean;
}

/** Widget 4: Interactive Hacker News story cards with an "Ask Agent" button. */
export interface StoryCardsBlock {
  id: string;
  type: 'story-cards';
  title: string;
  queryTopic: string;
  stories: StoryCardItem[];
}

/** Widget 5: Multi-column comparison table. */
export interface ComparisonTableBlock {
  id: string;
  type: 'comparison-table';
  title: string;
  headers: string[];
  rows: {
    pattern: string;
    controlLevel: string;
    securityProfile: string;
    bestUseCase: string;
    recommended?: boolean;
  }[];
}

/**
 * Widget 6: HUMAN-IN-THE-LOOP (HITL) APPROVAL GATE
 * When an AI Agent wants to change something important (like shifting server traffic),
 * it MUST NOT do it silently. Instead, it renders this Approve/Reject card and waits
 * for a human to click a button!
 */
export interface HitlApprovalBlock {
  id: string;
  type: 'hitl-approval';
  title: string;
  description: string;
  actionId: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  parameters: { key: string; label: string; value: string }[];
  approveLabel: string;
  rejectLabel: string;
  resolvedState?: 'approved' | 'rejected';
}

/** Union of all 6 allowed UI blocks in our Component Catalog. */
export type UiComponentBlock =
  | InsightBannerBlock
  | StatGridBlock
  | BarChartBlock
  | StoryCardsBlock
  | ComparisonTableBlock
  | HitlApprovalBlock;

/**
 * THE COMPLETE AI RESPONSE ("ENVELOPE"):
 * Instead of returning a string like "Here is some data...", the LLM returns
 * this JSON object containing a short intro sentence + an array of visual `blocks`.
 * You can inspect (and live-edit!) this exact JSON in the right-hand panel of the app.
 */
export interface GenerativeUiEnvelope {
  schemaVersion: '1.0';
  intent: string;
  layoutStrategy: 'single-focus' | 'analytical-dashboard' | 'decision-workflow';
  assistantNarrative: string;
  blocks: UiComponentBlock[];
}

/** Represents one full Question -> Agent Thinking -> Generated UI turn in the page. */
export interface AgentTurn {
  id: string;
  userPrompt: string;
  timestamp: string;
  isStreaming: boolean;
  engineBadge?: string;
  isRealAi?: boolean;
  trace: AgentTraceStep[];
  uiEnvelope: GenerativeUiEnvelope | null;
}

/**
 * BI-DIRECTIONAL EVENT (UI -> AGENT):
 * When the user clicks "Approve", "Reject", or "Synthesize Brief" inside a generated
 * widget, `DynamicUiRendererComponent` sends this event BACK to the Agent to run a new turn!
 */
export interface UiInteractionEvent {
  turnId: string;
  blockId: string;
  eventType: 'approve_plan' | 'reject_plan' | 'deep_dive_story' | 'drill_pattern' | 'bookmark_story';
  payload: Record<string, any>;
}

export interface PromptScenario {
  id: string;
  badge: string;
  title: string;
  prompt: string;
  description: string;
}

export interface ArchitecturePatternCard {
  name: string;
  subtitle: string;
  category: 'UI Generation' | 'Agentic Loop' | 'Safety & UX';
  summary: string;
  flowSteps: string[];
  tradeoff: string;
}

/** Plain-English dictionary entry for the "Start Here: AI Glossary & Guide" tab. */
export interface AiGlossaryTerm {
  id: string;
  term: string;
  shortTag: string;
  plainEnglish: string;
  realWorldAnalogy: string;
  whereInProject: string;
  demoScenarioId?: string;
}

/** Interactive walkthrough step explaining how the Angular files connect together. */
export interface ProjectFileWalkthrough {
  stepNumber: string;
  title: string;
  fileName: string;
  roleBadge: string;
  whatItDoes: string;
  keyTakeaway: string;
  codeSnippet: string;
}

export type LlmProviderId = 'gemini' | 'openai' | 'ollama';

/** Configuration for toggling between Simulated Offline Mode and Real AI Backend Mode. */
export interface RealAiConfig {
  enabled: boolean;
  backendUrl: string;
  provider: LlmProviderId;
  model: string;
  apiKey: string;
}

export interface BackendHealthStatus {
  checking: boolean;
  online: boolean;
  geminiEnvConfigured: boolean;
  openaiEnvConfigured: boolean;
  message: string;
}
