/**
 * ============================================================================
 * BACKEND FILE 4 OF 4: server/index.ts (TYPED EXPRESS 5 API SERVER)
 * ============================================================================
 * Start this TypeScript backend directly (Node 24 native TypeScript support):
 *   npm run backend
 *
 * Listens on http://localhost:3001 and exposes:
 *   - GET  /api/health            -> Shows server status & configured .env keys
 *   - POST /api/agent/generate-ui -> Runs real server tool + real LLM JSON UI generation
 *   - POST /api/agent/hitl-action -> Processes Human-in-the-Loop Approve/Reject callbacks
 * ============================================================================
 */
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { runGroundingToolForPrompt, getServerTelemetryTool } from './tools.ts';
import { synthesizeUiWithRealLlm } from './llm-providers.ts';
import type {
  AgentTraceStep,
  GenerateUiRequestBody,
  HitlActionRequestBody,
  HitlAuditRecord,
} from './types.ts';

const currentDir = import.meta.dirname;

function loadDotEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) {
    return;
  }
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) {
      continue;
    }
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^['"]|['"]$/g, '');
    if (key && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadDotEnvFile(path.join(currentDir, '.env'));
loadDotEnvFile(path.join(currentDir, '..', '.env'));

const app = express();
const PORT = Number(process.env['PORT']) || 3001;

app.use(express.json({ limit: '1mb' }));

// Allow Angular dev server (http://localhost:4200) to call this backend
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

const hitlAuditLog: HitlAuditRecord[] = [];

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'generative-ui-agent-backend-ts',
    runtime: 'TypeScript on Node ' + process.version,
    nodeVersion: process.version,
    port: PORT,
    configuredEnvKeys: {
      gemini: Boolean(process.env['GEMINI_API_KEY']),
      openai: Boolean(process.env['OPENAI_API_KEY']),
      ollamaUrl: process.env['OLLAMA_BASE_URL'] || 'http://localhost:11434',
    },
    auditEventsRecorded: hitlAuditLog.length,
  });
});

app.post(
  '/api/agent/generate-ui',
  async (req: Request<Record<string, string>, unknown, GenerateUiRequestBody>, res: Response) => {
    const { prompt, provider = 'gemini', model, apiKey } = req.body ?? {};
    if (!prompt || !String(prompt).trim()) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const trace: AgentTraceStep[] = [];
    const planStart = Date.now();

    try {
      // Phase 1: Thought
      trace.push({
        id: 'srv-step-1',
        phase: 'thought',
        label: `TypeScript Backend Router (${provider.toUpperCase()})`,
        detail: 'Received prompt on Express TS server. Selecting grounding tool before invoking real LLM.',
        latencyMs: Math.max(12, Date.now() - planStart),
        status: 'done',
      });

      // Phase 2: Real Server Tool Execution
      const toolResult = await runGroundingToolForPrompt(prompt);
      trace.push({
        id: 'srv-step-2',
        phase: 'tool_call',
        toolName: toolResult.toolName,
        label: `Executed Server Tool: ${toolResult.toolName}()`,
        detail: toolResult.summary,
        latencyMs: toolResult.latencyMs,
        status: 'done',
      });

      // Phase 3: Observation
      trace.push({
        id: 'srv-step-3',
        phase: 'observation',
        label: 'Grounded Context Prepared for LLM',
        detail: 'Injected live JSON observation into system prompt to prevent hallucinated metrics.',
        latencyMs: 14,
        status: 'done',
      });

      // Phase 4: Real LLM Structured JSON Synthesis
      const llmStart = Date.now();
      const llmResult = await synthesizeUiWithRealLlm({
        provider,
        model,
        apiKey,
        prompt,
        toolContext: toolResult,
      });
      const llmLatency = Date.now() - llmStart;

      trace.push({
        id: 'srv-step-4',
        phase: 'ui_synthesis',
        label: `Real LLM Synthesis (${llmResult.providerUsed} • ${llmResult.modelUsed})`,
        detail: `Generated ${llmResult.envelope.blocks.length} validated Angular UI blocks${
          llmResult.totalTokens ? ` (${llmResult.totalTokens} tokens)` : ''
        }.`,
        latencyMs: llmLatency,
        status: 'done',
      });

      res.json({
        mode: 'real-backend-ts',
        providerUsed: llmResult.providerUsed,
        modelUsed: llmResult.modelUsed,
        totalTokens: llmResult.totalTokens,
        trace,
        uiEnvelope: llmResult.envelope,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Real LLM synthesis failed.';
      res.status(500).json({
        error: message,
        trace,
      });
    }
  }
);

app.post(
  '/api/agent/hitl-action',
  async (req: Request<Record<string, string>, unknown, HitlActionRequestBody>, res: Response) => {
    const {
      actionId,
      approved,
      title,
      parameters,
      provider = 'gemini',
      model,
      apiKey,
    } = req.body ?? {};

    const auditRecord: HitlAuditRecord = {
      auditId: `AUDIT-${Date.now().toString().slice(-5)}`,
      timestamp: new Date().toISOString(),
      actionId: actionId || 'UNKNOWN-ACTION',
      decision: approved ? 'APPROVED' : 'REJECTED',
      title: title || 'Operator Decision',
      parameters: parameters ?? [],
    };
    hitlAuditLog.unshift(auditRecord);

    const telemetry = getServerTelemetryTool();
    const followUpPrompt = approved
      ? `The human operator APPROVED Human-in-the-Loop action "${auditRecord.actionId}" (${auditRecord.title}). Audit ID: ${auditRecord.auditId}. Generate a post-execution verification UI with an insight-banner (severity "success") and a stat-grid confirming the live system health.`
      : `The human operator REJECTED Human-in-the-Loop action "${auditRecord.actionId}" (${auditRecord.title}). Audit ID: ${auditRecord.auditId}. Generate a safe cancellation confirmation UI with an insight-banner (severity "info") and a stat-grid confirming zero production changes were made.`;

    try {
      const llmStart = Date.now();
      const llmResult = await synthesizeUiWithRealLlm({
        provider,
        model,
        apiKey,
        prompt: followUpPrompt,
        toolContext: telemetry,
      });

      const trace: AgentTraceStep[] = [
        {
          id: 'hitl-srv-1',
          phase: 'thought',
          label: 'Received Bi-Directional HITL Callback on TS Server',
          detail: `Operator ${auditRecord.decision} [${auditRecord.actionId}] -> Recorded ${auditRecord.auditId}.`,
          latencyMs: 11,
          status: 'done',
        },
        {
          id: 'hitl-srv-2',
          phase: 'tool_call',
          toolName: 'record_hitl_audit_and_verify',
          label: `Server Mutation & Telemetry Check (${auditRecord.auditId})`,
          detail: telemetry.summary,
          latencyMs: telemetry.latencyMs,
          status: 'done',
        },
        {
          id: 'hitl-srv-3',
          phase: 'ui_synthesis',
          label: `Real LLM Follow-Up UI (${llmResult.modelUsed})`,
          detail: 'Synthesized post-decision confirmation widgets.',
          latencyMs: Date.now() - llmStart,
          status: 'done',
        },
      ];

      res.json({
        mode: 'real-backend-ts',
        auditRecord,
        trace,
        uiEnvelope: llmResult.envelope,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'HITL follow-up failed.';
      res.status(500).json({ error: message });
    }
  }
);

app.listen(PORT, () => {
  console.log(`\n============================================================`);
  console.log(` Generative UI TypeScript Backend listening on port ${PORT}`);
  console.log(` Health Check: http://localhost:${PORT}/api/health`);
  console.log(` Gemini Key in .env: ${process.env['GEMINI_API_KEY'] ? 'YES' : 'NO (can paste in UI)'}`);
  console.log(` OpenAI Key in .env: ${process.env['OPENAI_API_KEY'] ? 'YES' : 'NO (can paste in UI)'}`);
  console.log(`============================================================\n`);
});
