/**
 * ============================================================================
 * BACKEND FILE 1 OF 4: server/types.ts (TYPED BACKEND & GEN-UI CONTRACTS)
 * ============================================================================
 * Mirrors the Angular frontend's `generative-ui.models.ts` contracts so our
 * Express TypeScript backend has full compile-time type safety!
 * ============================================================================
 */

export type LlmProviderId = 'gemini' | 'openai' | 'ollama';

export type AgentStepPhase = 'thought' | 'tool_call' | 'observation' | 'ui_synthesis';

export interface AgentTraceStep {
  id: string;
  phase: AgentStepPhase;
  label: string;
  detail: string;
  toolName?: string;
  latencyMs: number;
  status: 'running' | 'done';
}

export type UiBlockType =
  | 'insight-banner'
  | 'stat-grid'
  | 'bar-chart'
  | 'story-cards'
  | 'comparison-table'
  | 'hitl-approval';

export interface UiComponentBlock {
  id: string;
  type: UiBlockType;
  [key: string]: unknown;
}

export type LayoutStrategy = 'single-focus' | 'analytical-dashboard' | 'decision-workflow';

export interface GenerativeUiEnvelope {
  schemaVersion: '1.0';
  intent: string;
  layoutStrategy: LayoutStrategy;
  assistantNarrative: string;
  blocks: UiComponentBlock[];
}

export interface ToolExecutionResult {
  toolName: string;
  latencyMs: number;
  summary: string;
  data: Record<string, unknown>;
}

export interface LlmSynthesisRequest {
  provider: LlmProviderId;
  model?: string;
  apiKey?: string;
  prompt: string;
  toolContext: ToolExecutionResult;
}

export interface LlmSynthesisResult {
  envelope: GenerativeUiEnvelope;
  modelUsed: string;
  providerUsed: string;
  totalTokens: number | null;
}

export interface GenerateUiRequestBody {
  prompt?: string;
  provider?: LlmProviderId;
  model?: string;
  apiKey?: string;
}

export interface HitlActionRequestBody {
  actionId?: string;
  approved?: boolean;
  title?: string;
  parameters?: Array<{ key: string; label: string; value: string }>;
  provider?: LlmProviderId;
  model?: string;
  apiKey?: string;
}

export interface HitlAuditRecord {
  auditId: string;
  timestamp: string;
  actionId: string;
  decision: 'APPROVED' | 'REJECTED';
  title: string;
  parameters: Array<{ key: string; label: string; value: string }>;
}
