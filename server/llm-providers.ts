/**
 * ============================================================================
 * BACKEND FILE 3 OF 4: server/llm-providers.ts (TYPED REAL AI MODEL CONNECTOR)
 * ============================================================================
 * Connects our Express TypeScript backend to REAL Large Language Models:
 *   1. Google Gemini API (e.g., gemini-2.5-flash)
 *   2. OpenAI API        (e.g., gpt-4o-mini)
 *   3. Local Ollama      (e.g., llama3.2 running locally on port 11434 — free!)
 *
 * Forces the real LLM to output a strict JSON `GenerativeUiEnvelope` matching
 * `src/app/generative-ui/generative-ui.models.ts` so Angular renders real widgets!
 * ============================================================================
 */
import type {
  GenerativeUiEnvelope,
  LayoutStrategy,
  LlmSynthesisRequest,
  LlmSynthesisResult,
  ToolExecutionResult,
  UiBlockType,
  UiComponentBlock,
} from './types.ts';

const SYSTEM_PROMPT = `You are a Generative UI Architect AI powering an Angular 22 application.
Instead of replying with plain markdown text, you MUST respond ONLY with a valid JSON object matching the GenerativeUiEnvelope schema below.

ALLOWED WIDGET BLOCK TYPES ("blocks" array — pick 2 to 4 blocks that best fit the user's request):

1. "insight-banner":
{
  "id": "blk-1",
  "type": "insight-banner",
  "severity": "info" | "success" | "warning",
  "badge": "Short uppercase tag",
  "title": "Headline takeaway",
  "summary": "1-2 sentence executive insight"
}

2. "stat-grid":
{
  "id": "blk-2",
  "type": "stat-grid",
  "title": "Section title",
  "metrics": [
    { "label": "Metric Name", "value": "420 ms", "delta": "+12% vs baseline", "trend": "up" | "down" | "neutral" }
  ]
}

3. "bar-chart":
{
  "id": "blk-3",
  "type": "bar-chart",
  "title": "Chart Title",
  "subtitle": "What is being compared",
  "bars": [
    { "label": "Item A", "value": 85, "maxValue": 100, "unit": "%", "accent": "indigo" | "emerald" | "amber" | "rose" }
  ]
}

4. "story-cards" (use when showing articles, links, research items, or Hacker News stories):
{
  "id": "blk-4",
  "type": "story-cards",
  "title": "Feed Title",
  "queryTopic": "Topic",
  "stories": [
    { "objectID": "101", "title": "Article Title", "url": "https://news.ycombinator.com", "author": "author_name", "points": 250, "numComments": 80, "tag": "Top Signal" }
  ]
}

5. "comparison-table" (use when comparing technologies, plans, architectures, or options):
{
  "id": "blk-5",
  "type": "comparison-table",
  "title": "Comparison Matrix Title",
  "headers": ["Option", "Strength", "Trade-off", "Best Use Case"],
  "rows": [
    { "pattern": "Name", "controlLevel": "Col 2 value", "securityProfile": "Col 3 value", "bestUseCase": "Col 4 value", "recommended": true }
  ]
}

6. "hitl-approval" (Human-in-the-Loop approval gate — ALWAYS include when the user asks to deploy, approve, delete, shift traffic, refund, migrate, or perform an action):
{
  "id": "blk-6",
  "type": "hitl-approval",
  "title": "Approval Question?",
  "description": "Why human confirmation is required",
  "actionId": "ACTION-ID-01",
  "riskLevel": "Low" | "Medium" | "High",
  "parameters": [
    { "key": "target", "label": "Target Resource", "value": "production-cluster" }
  ],
  "approveLabel": "Approve & Execute",
  "rejectLabel": "Cancel Action"
}

ROOT JSON ENVELOPE REQUIRED:
{
  "schemaVersion": "1.0",
  "intent": "short_snake_case_intent",
  "layoutStrategy": "single-focus" | "analytical-dashboard" | "decision-workflow",
  "assistantNarrative": "1 friendly sentence explaining what UI you dynamically composed for the user.",
  "blocks": [ ...2 to 4 blocks from the catalog above... ]
}

Output ONLY raw JSON. Do not wrap in markdown code fences.`;

const ALLOWED_TYPES: ReadonlySet<UiBlockType> = new Set<UiBlockType>([
  'insight-banner',
  'stat-grid',
  'bar-chart',
  'story-cards',
  'comparison-table',
  'hitl-approval',
]);

const VALID_LAYOUTS: readonly LayoutStrategy[] = [
  'single-focus',
  'analytical-dashboard',
  'decision-workflow',
];

function sanitizeEnvelope(
  parsed: Record<string, unknown>,
  fallbackIntent = 'live_llm_synthesis'
): GenerativeUiEnvelope {
  const rawBlocks = Array.isArray(parsed?.blocks) ? parsed.blocks : [];
  const cleanBlocks: UiComponentBlock[] = rawBlocks
    .filter(
      (b): b is Record<string, unknown> & { type: UiBlockType } =>
        Boolean(b && typeof b === 'object' && ALLOWED_TYPES.has((b as { type: UiBlockType }).type))
    )
    .map((b, idx) => ({
      ...b,
      id: typeof b.id === 'string' && b.id ? b.id : `llm-blk-${idx + 1}-${Date.now()}`,
    }));

  if (cleanBlocks.length === 0) {
    cleanBlocks.push({
      id: 'llm-fallback-banner',
      type: 'insight-banner',
      severity: 'info',
      badge: 'Live AI Response',
      title: 'Synthesized Response',
      summary:
        typeof parsed?.assistantNarrative === 'string'
          ? parsed.assistantNarrative
          : 'The model responded without typed widget blocks.',
    });
  }

  const candidateLayout = parsed?.layoutStrategy as LayoutStrategy;
  const layoutStrategy: LayoutStrategy = VALID_LAYOUTS.includes(candidateLayout)
    ? candidateLayout
    : 'analytical-dashboard';

  return {
    schemaVersion: '1.0',
    intent: typeof parsed?.intent === 'string' && parsed.intent ? parsed.intent : fallbackIntent,
    layoutStrategy,
    assistantNarrative:
      typeof parsed?.assistantNarrative === 'string' && parsed.assistantNarrative
        ? parsed.assistantNarrative
        : 'Generated dynamically by the live AI model using your Angular Component Catalog.',
    blocks: cleanBlocks,
  };
}

function parseJsonSafely(rawText: string): Record<string, unknown> {
  const trimmed = String(rawText || '').trim();
  const stripped = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(stripped) as Record<string, unknown>;
}

interface ProviderCallParams {
  prompt: string;
  toolContext: ToolExecutionResult;
  apiKey?: string;
  model?: string;
}

async function callGemini(params: ProviderCallParams): Promise<LlmSynthesisResult> {
  const effectiveKey = params.apiKey || process.env['GEMINI_API_KEY'];
  if (!effectiveKey) {
    throw new Error(
      'Missing Gemini API Key. Paste your key in the UI settings bar or set GEMINI_API_KEY in server/.env.'
    );
  }
  const chosenModel = params.model || process.env['GEMINI_MODEL'] || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    chosenModel
  )}:generateContent?key=${encodeURIComponent(effectiveKey)}`;

  const userPayload = `USER REQUEST:\n${params.prompt}\n\nGROUNDED SERVER TOOL OBSERVATION (${params.toolContext.toolName}):\n${JSON.stringify(
    params.toolContext.data,
    null,
    2
  )}\n\nSynthesize the optimal GenerativeUiEnvelope JSON using real numbers/items from the tool observation whenever relevant.`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userPayload }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: 'application/json',
      },
    }),
  });

  const data = (await res.json()) as {
    error?: { message?: string };
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    usageMetadata?: { totalTokenCount?: number };
  };

  if (!res.ok) {
    throw new Error(data?.error?.message || `Gemini HTTP ${res.status}`);
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty candidate payload.');
  }

  const envelope = sanitizeEnvelope(parseJsonSafely(rawText), 'gemini_dynamic_ui');
  return {
    envelope,
    modelUsed: chosenModel,
    providerUsed: 'Google Gemini',
    totalTokens: data?.usageMetadata?.totalTokenCount ?? null,
  };
}

async function callOpenAi(params: ProviderCallParams): Promise<LlmSynthesisResult> {
  const effectiveKey = params.apiKey || process.env['OPENAI_API_KEY'];
  if (!effectiveKey) {
    throw new Error(
      'Missing OpenAI API Key. Paste your key in the UI settings bar or set OPENAI_API_KEY in server/.env.'
    );
  }
  const chosenModel = params.model || process.env['OPENAI_MODEL'] || 'gpt-4o-mini';
  const baseUrl = (process.env['OPENAI_BASE_URL'] || 'https://api.openai.com/v1').replace(/\/$/, '');

  const userPayload = `USER REQUEST:\n${params.prompt}\n\nGROUNDED SERVER TOOL OBSERVATION (${params.toolContext.toolName}):\n${JSON.stringify(
    params.toolContext.data,
    null,
    2
  )}`;

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${effectiveKey}`,
    },
    body: JSON.stringify({
      model: chosenModel,
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPayload },
      ],
    }),
  });

  const data = (await res.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
    usage?: { total_tokens?: number };
  };

  if (!res.ok) {
    throw new Error(data?.error?.message || `OpenAI HTTP ${res.status}`);
  }

  const rawText = data?.choices?.[0]?.message?.content || '';
  const envelope = sanitizeEnvelope(parseJsonSafely(rawText), 'openai_dynamic_ui');
  return {
    envelope,
    modelUsed: chosenModel,
    providerUsed: 'OpenAI',
    totalTokens: data?.usage?.total_tokens ?? null,
  };
}

async function callOllama(params: ProviderCallParams): Promise<LlmSynthesisResult> {
  const chosenModel = params.model || process.env['OLLAMA_MODEL'] || 'llama3.2';
  const ollamaHost = (process.env['OLLAMA_BASE_URL'] || 'http://localhost:11434').replace(/\/$/, '');

  const userPayload = `USER REQUEST:\n${params.prompt}\n\nGROUNDED SERVER TOOL OBSERVATION (${params.toolContext.toolName}):\n${JSON.stringify(
    params.toolContext.data,
    null,
    2
  )}`;

  const res = await fetch(`${ollamaHost}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: chosenModel,
      stream: false,
      format: 'json',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPayload },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Ollama HTTP ${res.status}. Make sure Ollama is running at ${ollamaHost}.`);
  }

  const data = (await res.json()) as {
    message?: { content?: string };
    eval_count?: number;
  };
  const rawText = data?.message?.content || '';
  const envelope = sanitizeEnvelope(parseJsonSafely(rawText), 'ollama_local_ui');
  return {
    envelope,
    modelUsed: chosenModel,
    providerUsed: 'Local Ollama',
    totalTokens: data?.eval_count ?? null,
  };
}

export async function synthesizeUiWithRealLlm(
  req: LlmSynthesisRequest
): Promise<LlmSynthesisResult> {
  const cleanProvider = String(req.provider || 'gemini').toLowerCase();
  if (cleanProvider === 'openai') {
    return await callOpenAi(req);
  }
  if (cleanProvider === 'ollama') {
    return await callOllama(req);
  }
  return await callGemini(req);
}
