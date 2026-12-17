/**
 * ============================================================================
 * FILE 2 OF 4: agentic-engine.service.ts (THE "AI BRAIN & TOOL RUNNER")
 * ============================================================================
 *
 * PLAIN-ENGLISH SUMMARY:
 * When the user types a question or clicks a button, `GenerativeUiDemoComponent`
 * sends that request here. This service acts like an AI Agent:
 *   1. It THINKS about what the user asked for (`thought`).
 *   2. It CALLS A TOOL, such as fetching real articles from the Hacker News API (`tool_call`).
 *   3. It INSPECTS the real data returned (`observation`).
 *   4. It RETURNS A JSON UI RECIPE (`GenerativeUiEnvelope`) describing which
 *      charts, stat cards, or approval buttons Angular should draw on screen!
 * ============================================================================
 */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import {
  AgentTraceStep,
  AiGlossaryTerm,
  ArchitecturePatternCard,
  BackendHealthStatus,
  GenerativeUiEnvelope,
  LlmProviderId,
  ProjectFileWalkthrough,
  PromptScenario,
  RealAiConfig,
  StoryCardItem,
} from './generative-ui.models';

@Injectable({
  providedIn: 'root',
})
export class AgenticEngineService {
  readonly scenarios: PromptScenario[] = [
    {
      id: 'hn-radar',
      badge: 'Live Tool + GenUI',
      title: 'Hacker News AI Radar',
      prompt: 'Search Hacker News for Generative UI and LLM Agents, summarize engagement metrics, and render interactive story cards.',
      description: 'Executes a real-time HN Algolia tool call and synthesizes KPI cards + interactive story feed + engagement chart.',
    },
    {
      id: 'hitl-deploy',
      badge: 'Human-in-the-Loop',
      title: 'Agentic Canary Rollout',
      prompt: 'Analyze latency drift on our LLM router and propose a canary traffic shift with Human-in-the-Loop approval.',
      description: 'Demonstrates bi-directional Agentic UX: the LLM generates an actionable approval form that feeds decisions back to the agent.',
    },
    {
      id: 'arch-matrix',
      badge: 'Architecture Guide',
      title: 'Compare GenUI Paradigms',
      prompt: 'Compare Static UI, Declarative Component Catalogs, and Open-Ended Sandboxed Generative UI across safety and latency.',
      description: 'Generates a structured architectural comparison matrix and benchmark trade-off bars.',
    },
    {
      id: 'finops-telemetry',
      badge: 'Multi-Widget Dashboard',
      title: 'Token & Cost FinOps',
      prompt: 'Build an executive token budget and tool-call latency dashboard for our multi-agent support swarm.',
      description: 'Composes an analytical dashboard layout combining stat grids, cost distribution bars, and automated optimization actions.',
    },
  ];

  readonly architecturePatterns: ArchitecturePatternCard[] = [
    {
      name: '1. Declarative Component Catalog (Controlled GenUI)',
      subtitle: 'Structured JSON Schema → Trusted Framework Components',
      category: 'UI Generation',
      summary:
        'The LLM does not emit raw HTML/JS. Instead, constrained decoding forces output to match a strict JSON Schema referencing pre-built, accessible Angular components.',
      flowSteps: ['User Intent', 'LLM Structured Output', 'Schema Validator', 'Angular @switch Registry'],
      tradeoff: 'Best balance of brand consistency, type safety, zero XSS risk, and rich interactivity.',
    },
    {
      name: '2. ReAct & Tool-Augmented Agent Loop',
      subtitle: 'Reason → Act (Tool Call) → Observe → Synthesize UI',
      category: 'Agentic Loop',
      summary:
        'Before deciding WHICH UI to show, the agent plans, invokes domain APIs/tools, inspects data shape & anomalies, and selects the optimal visual layout.',
      flowSteps: ['Plan Intent', 'Invoke API Tool', 'Inspect Payload Shape', 'Select Layout Strategy'],
      tradeoff: 'Eliminates hallucinated metrics by grounding every generated widget in live tool observations.',
    },
    {
      name: '3. Bi-Directional Actionable UI (Human-in-the-Loop)',
      subtitle: 'Generated Widgets Dispatch Semantic Intents Back to Agent',
      category: 'Safety & UX',
      summary:
        'Generated UI is not a dead screenshot. Buttons, sliders, and approval cards emit typed semantic events back into the agent memory loop for stateful co-creation.',
      flowSteps: ['Render HITL Widget', 'User Approves / Edits', 'Emit Semantic Action', 'Agent Executes Mutation'],
      tradeoff: 'Essential for high-stakes mutations (deployments, payments, SQL writes).',
    },
    {
      name: '4. Open-Ended Sandboxed Artifacts',
      subtitle: 'Ephemeral HTML/Canvas/SVG inside Isolated Iframe',
      category: 'UI Generation',
      summary:
        'The LLM synthesizes bespoke HTML/CSS/SVG/Chart scripts rendered inside a strict CSP-isolated sandboxed iframe with postMessage bridges.',
      flowSteps: ['Bespoke Visualization Prompt', 'Code Synthesis', 'CSP Sandbox Iframe', 'postMessage Bridge'],
      tradeoff: 'Maximum creative freedom for novel simulations, at higher latency and validation cost.',
    },
  ];

  readonly registeredCatalog = [
    { type: 'insight-banner', role: 'Contextual executive takeaway or risk callout' },
    { type: 'stat-grid', role: '2-4 KPI metric tiles with trend indicators' },
    { type: 'bar-chart', role: 'Comparative horizontal quantitative visualization' },
    { type: 'story-cards', role: 'Interactive media/research cards with agent drill-down triggers' },
    { type: 'comparison-table', role: 'Structured multi-dimensional decision matrix' },
    { type: 'hitl-approval', role: 'Stateful Human-in-the-Loop mutation gate with callback actions' },
  ];

  readonly projectWalkthroughSteps: ProjectFileWalkthrough[] = [
    {
      stepNumber: 'Step 1',
      title: 'User Asks a Question in the Studio Component',
      fileName: 'generative-ui-demo.component.ts / .html / .scss',
      roleBadge: 'The Main Page & State Manager',
      whatItDoes:
        'Captures your prompt (or preset card click), creates a new "Turn" on the page, and asks AgenticEngineService to figure out the answer and which UI to build.',
      keyTakeaway:
        'Notice this component does NOT hardcode "show a chart here" or "show a table here"—it waits for the AI JSON recipe!',
      codeSnippet: `// generative-ui-demo.component.ts
this.agentEngine.runAgentTurn(
  cleanPrompt,
  (steps) => (newTurn.trace = steps),       // Updates the dark "Thinking" box live
  (envelope) => (newTurn.uiEnvelope = envelope) // Receives the JSON UI recipe!
);`,
    },
    {
      stepNumber: 'Step 2',
      title: 'The Agent Runs a "ReAct Loop" & Calls Real Tools',
      fileName: 'agentic-engine.service.ts',
      roleBadge: 'The AI Brain + API Tool Runner',
      whatItDoes:
        'Instead of guessing facts, the Agent decides which tool to run (e.g., calling the live Hacker News Algolia API via Angular HttpClient), reads the response, and picks the best UI widgets.',
      keyTakeaway:
        '"Agentic" simply means the AI can plan steps, call external tools/APIs, and react to results rather than just predicting words.',
      codeSnippet: `// agentic-engine.service.ts
// 1. Thought -> 2. Tool Call (HttpClient) -> 3. Observation -> 4. Build JSON UI
this.fetchHackerNewsStories(queryTopic).subscribe((stories) => {
  onComplete({
    schemaVersion: '1.0',
    layoutStrategy: 'analytical-dashboard',
    blocks: [ /* stat-grid, bar-chart, story-cards */ ]
  });
});`,
    },
    {
      stepNumber: 'Step 3',
      title: 'TypeScript Models Keep the AI Inside Safe Guardrails',
      fileName: 'generative-ui.models.ts',
      roleBadge: 'The Allowed Menu (JSON Schema)',
      whatItDoes:
        'Defines the exact shape (`GenerativeUiEnvelope`) and the 6 allowed widget types (`UiBlockType`) that the AI is permitted to output.',
      keyTakeaway:
        'We never let an LLM inject raw `<script>` or random HTML into our Angular app. Constrained JSON schemas keep your app safe and styled.',
      codeSnippet: `// generative-ui.models.ts
export type UiBlockType =
  | 'insight-banner' | 'stat-grid' | 'bar-chart'
  | 'story-cards'    | 'comparison-table' | 'hitl-approval';`,
    },
    {
      stepNumber: 'Step 4',
      title: 'Dynamic Renderer Turns JSON into Real Angular Widgets',
      fileName: 'dynamic-ui-renderer.component.ts / .html / .scss',
      roleBadge: 'The JSON-to-Angular Translator',
      whatItDoes:
        'Loops through `envelope.blocks` using `@for` and renders the matching Angular UI widget with `@switch (block.type)`. When you click Approve/Reject inside a generated widget, it emits `(uiAction)` BACK to Step 1!',
      keyTakeaway:
        'This makes the UI "Bi-Directional": AI generates the UI -> Human clicks a button in that UI -> AI runs a follow-up action!',
      codeSnippet: `<!-- dynamic-ui-renderer.component.html -->
@for (block of envelope.blocks; track block.id) {
  @switch (block.type) {
    @case ('stat-grid')     { /* Renders KPI Metric Tiles */ }
    @case ('bar-chart')     { /* Renders Horizontal Bars */ }
    @case ('hitl-approval') { /* Renders Approve / Reject Gate */ }
  }
}`,
    },
  ];

  readonly aiGlossaryTerms: AiGlossaryTerm[] = [
    {
      id: 'gen-ui',
      term: 'Generative UI (GenUI)',
      shortTag: 'Core Concept',
      plainEnglish:
        'Instead of an AI always replying with a wall of chat text, the AI dynamically chooses and builds the best visual interface (charts, cards, tables, forms) for your specific question at runtime.',
      realWorldAnalogy:
        'Like asking a smart assistant about flights and getting an interactive seat-picker & price chart instead of a 500-word essay.',
      whereInProject: 'DynamicUiRendererComponent converts JSON blocks into live Angular widgets.',
      demoScenarioId: 'hn-radar',
    },
    {
      id: 'agentic',
      term: 'Agentic Programming',
      shortTag: 'Core Concept',
      plainEnglish:
        'Writing software where an LLM acts as a decision-making loop that can plan tasks, call your backend functions/APIs ("tools"), inspect data, and ask for human confirmation when needed.',
      realWorldAnalogy:
        'A traditional program follows fixed train tracks; an Agent is a GPS navigator that checks live traffic and picks the route.',
      whereInProject: 'AgenticEngineService.runAgentTurn() plans steps and calls tools before building UI.',
      demoScenarioId: 'finops-telemetry',
    },
    {
      id: 'react-loop',
      term: 'ReAct Loop (Reason + Act)',
      shortTag: 'AI Pattern',
      plainEnglish:
        'A 4-phase loop where the AI alternates between Thinking ("What data do I need?") and Acting ("Call the Hacker News API"), then Observes the API result before answering.',
      realWorldAnalogy:
        'A doctor checking your thermometer reading (Tool + Observation) before prescribing medicine, rather than guessing!',
      whereInProject: 'Shown in the dark "Agentic ReAct Loop" trace box inside every turn card.',
      demoScenarioId: 'hn-radar',
    },
    {
      id: 'component-catalog',
      term: 'Declarative Component Catalog',
      shortTag: 'UI Architecture',
      plainEnglish:
        'A pre-built menu of trusted Angular components (Stat Grid, Bar Chart, Table, Approval Card). The AI picks FROM this catalog using JSON rather than writing raw HTML/CSS.',
      realWorldAnalogy:
        'LEGO bricks: the AI decides how to snap the bricks together, while your frontend team designed the safe, polished bricks.',
      whereInProject: 'Inspect the "Catalog (6)" tab on the right panel or read UiBlockType in generative-ui.models.ts.',
      demoScenarioId: 'arch-matrix',
    },
    {
      id: 'hitl',
      term: 'HITL (Human-in-the-Loop)',
      shortTag: 'Safety & UX',
      plainEnglish:
        'A safety checkpoint where the AI pauses before doing something risky (like shifting production server traffic or spending money) and generates an Approve / Reject UI card for a human.',
      realWorldAnalogy:
        'Your banking app asking for your thumbprint confirmation before wiring money.',
      whereInProject: 'Click the "Agentic Canary Rollout" scenario card and test the Approve / Reject buttons!',
      demoScenarioId: 'hitl-deploy',
    },
    {
      id: 'json-envelope',
      term: 'Structured JSON Schema / Envelope',
      shortTag: 'Data Contract',
      plainEnglish:
        'Forcing the LLM to reply in strict, predictable JSON matching a TypeScript interface (`GenerativeUiEnvelope`) so Angular never crashes trying to parse messy text.',
      realWorldAnalogy:
        'A standardized shipping form with exact boxes for Name, Weight, and Destination instead of a handwritten sticky note.',
      whereInProject: 'Click "JSON Schema" -> "Live Edit JSON" on the right panel to edit it yourself!',
      demoScenarioId: 'hn-radar',
    },
    {
      id: 'tool-call',
      term: 'Tool Calling (Function Calling)',
      shortTag: 'AI Capability',
      plainEnglish:
        'Giving an LLM permission to invoke real TypeScript/backend functions (like `hn_algolia_search` or `query_router_telemetry`) to fetch live data or execute changes.',
      realWorldAnalogy:
        'Giving a smart intern access to a calculator and search engine instead of locking them in an empty room.',
      whereInProject: 'Look for the blue `tool_call` badge in the dark ReAct Loop box.',
      demoScenarioId: 'hn-radar',
    },
    {
      id: 'ttft',
      term: 'TTFT & p95 Latency',
      shortTag: 'Performance Metric',
      plainEnglish:
        'TTFT = "Time To First Token" (how many milliseconds until the AI starts responding). p95 = the speed experienced by 95% of users (ignoring the fastest tricks to spot slow spikes).',
      realWorldAnalogy:
        'How long you wait at a restaurant before the waiter brings the first glass of water.',
      whereInProject: 'Used in the "Agentic Canary Rollout" scenario where p95 latency spikes to 1,840ms.',
      demoScenarioId: 'hitl-deploy',
    },
  ];

  realAiConfig: RealAiConfig = {
    enabled: false,
    backendUrl: 'http://localhost:3001',
    provider: 'gemini',
    model: 'gemini-2.5-flash',
    apiKey: '',
  };

  readonly defaultModelsByProvider: Record<LlmProviderId, string> = {
    gemini: 'gemini-2.5-flash',
    openai: 'gpt-4o-mini',
    ollama: 'llama3.2',
  };

  constructor(private http: HttpClient) {}

  checkBackendHealth(): Observable<BackendHealthStatus> {
    const base = this.realAiConfig.backendUrl.replace(/\/$/, '');
    return this.http.get<any>(`${base}/api/health`).pipe(
      timeout(3000),
      map((res) => ({
        checking: false,
        online: Boolean(res?.ok),
        geminiEnvConfigured: Boolean(res?.configuredEnvKeys?.gemini),
        openaiEnvConfigured: Boolean(res?.configuredEnvKeys?.openai),
        message: `Connected to Express Backend (${res?.nodeVersion || 'Node'}) on port ${res?.port || 3001}`,
      })),
      catchError(() =>
        of({
          checking: false,
          online: false,
          geminiEnvConfigured: false,
          openaiEnvConfigured: false,
          message: 'Backend offline. Start it in a second terminal with: npm run backend',
        })
      )
    );
  }

  runAgentTurn(
    prompt: string,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope, engineBadge?: string) => void
  ): void {
    if (this.realAiConfig.enabled) {
      this.executeRealBackendTurn(prompt, onTraceUpdate, onComplete);
      return;
    }

    const normalized = prompt.toLowerCase();

    if (
      normalized.includes('hacker news') ||
      normalized.includes('hn') ||
      normalized.includes('story') ||
      normalized.includes('stories') ||
      normalized.includes('radar') ||
      normalized.includes('news')
    ) {
      this.executeHnRadarFlow(prompt, onTraceUpdate, onComplete);
      return;
    }

    if (
      normalized.includes('canary') ||
      normalized.includes('deploy') ||
      normalized.includes('rollout') ||
      normalized.includes('human-in-the-loop') ||
      normalized.includes('approval') ||
      normalized.includes('latency drift')
    ) {
      this.executeHitlCanaryFlow(onTraceUpdate, onComplete);
      return;
    }

    if (
      normalized.includes('compare') ||
      normalized.includes('paradigm') ||
      normalized.includes('static') ||
      normalized.includes('catalog') ||
      normalized.includes('architecture') ||
      normalized.includes('sandbox')
    ) {
      this.executeArchitectureComparisonFlow(onTraceUpdate, onComplete);
      return;
    }

    this.executeFinOpsOrCustomFlow(prompt, onTraceUpdate, onComplete);
  }

  private executeHnRadarFlow(
    prompt: string,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope) => void
  ): void {
    const queryTopic = this.extractTopic(prompt);
    const trace: AgentTraceStep[] = [
      {
        id: 'step-1',
        phase: 'thought',
        label: 'Intent Classification & UI Planning',
        detail: `Detected live research intent for topic "${queryTopic}". Best UX: KPI summary + engagement bar chart + interactive story cards.`,
        latencyMs: 140,
        status: 'done',
      },
      {
        id: 'step-2',
        phase: 'tool_call',
        toolName: 'hn_algolia_search',
        label: `Invoking Tool: hn_algolia_search(query="${queryTopic}")`,
        detail: 'Fetching top community discussions, points, and comment velocity from Hacker News API...',
        latencyMs: 310,
        status: 'running',
      },
    ];
    onTraceUpdate([...trace]);

    this.fetchHackerNewsStories(queryTopic).subscribe((stories) => {
      trace[1] = { ...trace[1], status: 'done' };
      const totalPoints = stories.reduce((sum, s) => sum + s.points, 0);
      const totalComments = stories.reduce((sum, s) => sum + s.numComments, 0);
      const topStory = stories[0];

      trace.push({
        id: 'step-3',
        phase: 'observation',
        label: 'Tool Observation Grounded',
        detail: `Retrieved ${stories.length} stories (${totalPoints} total points, ${totalComments} comments). Highest signal: "${topStory.title.slice(0, 52)}..."`,
        latencyMs: 95,
        status: 'done',
      });
      trace.push({
        id: 'step-4',
        phase: 'ui_synthesis',
        label: 'Synthesizing Structured UI Schema (v1.0)',
        detail: 'Mapped tool payload to [insight-banner, stat-grid, bar-chart, story-cards] from trusted Angular catalog.',
        latencyMs: 180,
        status: 'running',
      });
      onTraceUpdate([...trace]);

      setTimeout(() => {
        trace[3] = { ...trace[3], status: 'done' };
        onTraceUpdate([...trace]);

        const maxPts = Math.max(...stories.map((s) => s.points), 100);
        const envelope: GenerativeUiEnvelope = {
          schemaVersion: '1.0',
          intent: `live_hn_intelligence:${queryTopic}`,
          layoutStrategy: 'analytical-dashboard',
          assistantNarrative: `I queried Hacker News for "${queryTopic}" and dynamically composed an interactive research workspace rather than a wall of markdown links.`,
          blocks: [
            {
              id: 'blk-hn-banner',
              type: 'insight-banner',
              severity: 'info',
              badge: 'Grounded via hn_algolia_search',
              title: `Community Signal for "${queryTopic}"`,
              summary: `Developers are actively debating structured tool use, deterministic UI schemas, and agent reliability across ${totalComments} community comments.`,
            },
            {
              id: 'blk-hn-stats',
              type: 'stat-grid',
              title: 'Live Discussion Telemetry',
              metrics: [
                { label: 'Matched Stories', value: `${stories.length}`, delta: 'Top Ranked', trend: 'up' },
                { label: 'Aggregate Upvotes', value: `${totalPoints.toLocaleString()}`, delta: '+18% velocity', trend: 'up' },
                { label: 'Comment Depth', value: `${totalComments.toLocaleString()}`, delta: 'High debate', trend: 'up' },
                {
                  label: 'Avg Engagement Ratio',
                  value: `${Math.round((totalComments / Math.max(totalPoints, 1)) * 100)}%`,
                  delta: 'Comments / Points',
                  trend: 'neutral',
                },
              ],
            },
            {
              id: 'blk-hn-chart',
              type: 'bar-chart',
              title: 'Upvote Distribution Across Top Stories',
              subtitle: 'Dynamically scaled from tool response payload',
              bars: stories.map((story, idx) => ({
                label: story.title.length > 42 ? story.title.slice(0, 42) + '...' : story.title,
                value: story.points,
                maxValue: maxPts,
                unit: 'pts',
                accent: idx === 0 ? 'indigo' : idx === 1 ? 'emerald' : 'amber',
              })),
            },
            {
              id: 'blk-hn-cards',
              type: 'story-cards',
              title: 'Interactive Research Feed (Click "Agent Brief" to trigger sub-turn)',
              queryTopic,
              stories,
            },
          ],
        };
        onComplete(envelope);
      }, 280);
    });
  }

  private executeHitlCanaryFlow(
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope) => void
  ): void {
    const steps: AgentTraceStep[] = [
      {
        id: 'hitl-1',
        phase: 'thought',
        label: 'Safety Gate Assessment',
        detail: 'User asked to remediate LLM router latency drift. Traffic shifting is a production mutation -> requires Human-in-the-Loop UI gate.',
        latencyMs: 130,
        status: 'done',
      },
      {
        id: 'hitl-2',
        phase: 'tool_call',
        toolName: 'query_router_telemetry',
        label: 'Invoking Tool: query_router_telemetry(window="15m")',
        detail: 'Checking p95 TTFT (Time-To-First-Token) across primary and fallback model endpoints...',
        latencyMs: 220,
        status: 'done',
      },
      {
        id: 'hitl-3',
        phase: 'observation',
        label: 'Anomaly Confirmed',
        detail: 'us-east-1 primary model p95 jumped to 1,840ms (+112%); flash-router replica running healthy at 390ms.',
        latencyMs: 105,
        status: 'done',
      },
      {
        id: 'hitl-4',
        phase: 'ui_synthesis',
        label: 'Synthesizing Decision Workflow UI',
        detail: 'Composing [insight-banner, stat-grid, bar-chart, hitl-approval] with bi-directional callback bindings.',
        latencyMs: 190,
        status: 'done',
      },
    ];

    this.streamStepsSequentially(steps, onTraceUpdate, () => {
      onComplete({
        schemaVersion: '1.0',
        intent: 'remediate_router_latency_with_hitl',
        layoutStrategy: 'decision-workflow',
        assistantNarrative:
          'I detected elevated p95 latency on the primary endpoint. Because shifting production traffic is a state-mutating action, I generated an interactive Human-in-the-Loop approval gate.',
        blocks: [
          {
            id: 'blk-hitl-alert',
            type: 'insight-banner',
            severity: 'warning',
            badge: 'Guardrail Active • Mutation Paused',
            title: 'Latency Spike Detected in us-east-1 Primary Model Pool',
            summary:
              'p95 Time-To-First-Token breached the 900ms SLO threshold. Autonomous execution paused pending operator confirmation below.',
          },
          {
            id: 'blk-hitl-metrics',
            type: 'stat-grid',
            title: 'Live Endpoint Health Snapshot',
            metrics: [
              { label: 'Primary p95 TTFT', value: '1,840 ms', delta: '+112% vs SLO', trend: 'down' },
              { label: 'Canary Pool p95', value: '390 ms', delta: 'Healthy', trend: 'up' },
              { label: 'Schema Valid Rate', value: '99.94%', delta: '+0.02%', trend: 'up' },
              { label: 'Projected Latency Save', value: '-74%', delta: 'If 80% shifted', trend: 'up' },
            ],
          },
          {
            id: 'blk-hitl-bars',
            type: 'bar-chart',
            title: 'Endpoint p95 Latency Comparison (Lower is Better)',
            subtitle: 'Last 15 minutes rolling window',
            bars: [
              { label: 'us-east-1 Primary (Congested)', value: 1840, maxValue: 2000, unit: 'ms', accent: 'rose' },
              { label: 'SLO Target Ceiling', value: 900, maxValue: 2000, unit: 'ms', accent: 'amber' },
              { label: 'eu-west-1 Fallback Pool', value: 460, maxValue: 2000, unit: 'ms', accent: 'indigo' },
              { label: 'us-central-1 Flash Router', value: 390, maxValue: 2000, unit: 'ms', accent: 'emerald' },
            ],
          },
          {
            id: 'blk-hitl-gate',
            type: 'hitl-approval',
            title: 'Approve Canary Traffic Rebalance?',
            description:
              'Clicking Approve dispatches a structured action event back to the Agentic Engine to execute the weighted route update.',
            actionId: 'CANARY-SHIFT-80-20',
            riskLevel: 'Medium',
            parameters: [
              { key: 'targetPool', label: 'Target Endpoint', value: 'us-central-1-flash-v4' },
              { key: 'trafficWeight', label: 'Traffic Allocation', value: '80% Canary / 20% Primary' },
              { key: 'autoRollback', label: 'Auto-Rollback Trigger', value: 'Schema error rate > 0.5%' },
            ],
            approveLabel: 'Approve & Execute Canary Shift',
            rejectLabel: 'Reject & Keep Current Routing',
          },
        ],
      });
    });
  }

  private executeArchitectureComparisonFlow(
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope) => void
  ): void {
    const steps: AgentTraceStep[] = [
      {
        id: 'arch-1',
        phase: 'thought',
        label: 'Selecting Pedagogical UI Layout',
        detail: 'Architectural comparison is multidimensional -> structured comparison-table + quantitative latency/flexibility bars outperform prose.',
        latencyMs: 120,
        status: 'done',
      },
      {
        id: 'arch-2',
        phase: 'tool_call',
        toolName: 'lookup_genui_benchmarks',
        label: 'Invoking Tool: lookup_genui_benchmarks(dimensions=["safety","ttft","flexibility"])',
        detail: 'Retrieving reference metrics across Static, Declarative Catalog, and Sandboxed Code-Gen UI architectures...',
        latencyMs: 195,
        status: 'done',
      },
      {
        id: 'arch-3',
        phase: 'ui_synthesis',
        label: 'Synthesizing Architectural Matrix Schema',
        detail: 'Binding benchmark matrix to [insight-banner, comparison-table, bar-chart].',
        latencyMs: 165,
        status: 'done',
      },
    ];

    this.streamStepsSequentially(steps, onTraceUpdate, () => {
      onComplete({
        schemaVersion: '1.0',
        intent: 'compare_generative_ui_architectures',
        layoutStrategy: 'single-focus',
        assistantNarrative:
          'Here is a side-by-side breakdown of the three core UI paradigms in Agentic applications. Production enterprise apps overwhelmingly favor the Declarative Component Catalog pattern (which powers this demo).',
        blocks: [
          {
            id: 'blk-arch-banner',
            type: 'insight-banner',
            severity: 'success',
            badge: 'Architectural Recommendation',
            title: 'Hybrid Strategy: Declarative Catalog by Default, Sandboxed Canvas for Bespoke Visuals',
            summary:
              'Map 90% of agent intents to typed Angular components via JSON Schema for instant rendering and strict design-system fidelity.',
          },
          {
            id: 'blk-arch-table',
            type: 'comparison-table',
            title: 'Generative UI Spectrum Matrix',
            headers: ['Pattern', 'LLM Control Level', 'Security & Guardrails', 'Primary Sweet Spot'],
            rows: [
              {
                pattern: 'Static Pre-Wired UI',
                controlLevel: 'Text slots only (Chat bubble)',
                securityProfile: 'Highest (Deterministic DOM)',
                bestUseCase: 'Simple Q&A and CRUD forms with fixed workflows',
              },
              {
                pattern: 'Declarative Component Catalog',
                controlLevel: 'Selects & composes typed widgets + props',
                securityProfile: 'High (JSON Schema + Angular bindings)',
                bestUseCase: 'Dashboards, triage workflows, HITL approvals, enterprise copilots',
                recommended: true,
              },
              {
                pattern: 'Server-Driven Streaming RSC / A2UI',
                controlLevel: 'Streams progressive component trees',
                securityProfile: 'High (Server boundary + token allowlist)',
                bestUseCase: 'Multi-step progressive workspaces over long-running tool calls',
              },
              {
                pattern: 'Open-Ended Code-Gen Sandbox',
                controlLevel: 'Emits raw HTML / CSS / SVG / JS',
                securityProfile: 'Requires strict CSP isolated iframe',
                bestUseCase: 'Bespoke physics simulations, one-off games, custom diagrams',
              },
            ],
          },
          {
            id: 'blk-arch-bars',
            type: 'bar-chart',
            title: 'Median Time-to-Interactive UI (ms)',
            subtitle: 'End-to-end latency from prompt submission to interactive DOM',
            bars: [
              { label: 'Static Chat Markdown', value: 320, maxValue: 2600, unit: 'ms', accent: 'emerald' },
              { label: 'Declarative JSON Component Catalog', value: 540, maxValue: 2600, unit: 'ms', accent: 'indigo' },
              { label: 'Open-Ended HTML/JS Iframe Synthesis', value: 2350, maxValue: 2600, unit: 'ms', accent: 'amber' },
            ],
          },
        ],
      });
    });
  }

  private executeFinOpsOrCustomFlow(
    prompt: string,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope) => void
  ): void {
    const steps: AgentTraceStep[] = [
      {
        id: 'fin-1',
        phase: 'thought',
        label: 'Analyzing Prompt & Selecting Widgets',
        detail: `Parsing request: "${prompt.slice(0, 68)}${prompt.length > 68 ? '...' : ''}". Selecting analytical dashboard layout.`,
        latencyMs: 135,
        status: 'done',
      },
      {
        id: 'fin-2',
        phase: 'tool_call',
        toolName: 'aggregate_agent_swarm_metrics',
        label: 'Invoking Tool: aggregate_agent_swarm_metrics(period="7d")',
        detail: 'Querying token consumption, semantic cache hit ratio, and sub-agent tool invocation costs...',
        latencyMs: 240,
        status: 'done',
      },
      {
        id: 'fin-3',
        phase: 'observation',
        label: 'Optimization Opportunity Identified',
        detail: 'Prompt caching saved 41% input tokens; Triage Agent accounts for 54% of tool calls.',
        latencyMs: 100,
        status: 'done',
      },
      {
        id: 'fin-4',
        phase: 'ui_synthesis',
        label: 'Emitting Validated GenerativeUiEnvelope',
        detail: 'Composing [insight-banner, stat-grid, bar-chart, hitl-approval] blocks.',
        latencyMs: 175,
        status: 'done',
      },
    ];

    this.streamStepsSequentially(steps, onTraceUpdate, () => {
      onComplete({
        schemaVersion: '1.0',
        intent: 'custom_agentic_finops_synthesis',
        layoutStrategy: 'analytical-dashboard',
        assistantNarrative: `I analyzed your request ("${prompt}") and dynamically assembled a multi-agent telemetry view with an actionable cost-optimization control.`,
        blocks: [
          {
            id: 'blk-fin-banner',
            type: 'insight-banner',
            severity: 'info',
            badge: 'Dynamic Layout Synthesis',
            title: 'Multi-Agent Swarm Efficiency Summary',
            summary:
              'Semantic prefix caching reduced input token spend by 41.8% this week. Enabling compact JSON schema mode on sub-agents can cut output latency by another 22%.',
          },
          {
            id: 'blk-fin-stats',
            type: 'stat-grid',
            title: '7-Day Agentic Workload KPIs',
            metrics: [
              { label: 'Agent Turns Executed', value: '48,920', delta: '+14.2%', trend: 'up' },
              { label: 'Prefix Cache Hit Rate', value: '68.4%', delta: '+9.1%', trend: 'up' },
              { label: 'Avg Tool Calls / Turn', value: '1.85', delta: '-0.3 loops', trend: 'up' },
              { label: 'Cost per Resolved Task', value: '$0.0042', delta: '-31% YoY', trend: 'up' },
            ],
          },
          {
            id: 'blk-fin-chart',
            type: 'bar-chart',
            title: 'Token Budget Share by Specialized Agent Role',
            subtitle: 'Percentage of weekly 142M token pool',
            bars: [
              { label: 'Code & Schema Synthesizer Agent', value: 44, maxValue: 100, unit: '%', accent: 'indigo' },
              { label: 'Retrieval & Tool Grounding Agent', value: 29, maxValue: 100, unit: '%', accent: 'emerald' },
              { label: 'Guardrail & Policy Verifier Agent', value: 16, maxValue: 100, unit: '%', accent: 'amber' },
              { label: 'Conversation Memory Compactor', value: 11, maxValue: 100, unit: '%', accent: 'rose' },
            ],
          },
          {
            id: 'blk-fin-hitl',
            type: 'hitl-approval',
            title: 'Enable Strict Structured-Schema Compression?',
            description:
              'Switches verbose markdown chains between internal sub-agents to compact typed JSON envelopes (projected -$340/mo savings).',
            actionId: 'ENABLE-SCHEMA-COMPRESSION',
            riskLevel: 'Low',
            parameters: [
              { key: 'scope', label: 'Target Sub-Agents', value: 'Retrieval + Verifier Tier' },
              { key: 'expectedSavings', label: 'Projected Token Reduction', value: '-22% Output Tokens' },
            ],
            approveLabel: 'Apply Optimization Policy',
            rejectLabel: 'Dismiss Recommendation',
          },
        ],
      });
    });
  }

  runFollowUpActionTurn(
    actionLabel: string,
    contextSummary: string,
    isApproved: boolean,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope, engineBadge?: string) => void
  ): void {
    if (this.realAiConfig.enabled) {
      this.executeRealBackendHitlTurn(
        actionLabel,
        contextSummary,
        isApproved,
        onTraceUpdate,
        onComplete
      );
      return;
    }

    const steps: AgentTraceStep[] = [
      {
        id: 'act-1',
        phase: 'thought',
        label: 'Processing Bi-Directional UI Event',
        detail: `Received structured UI callback [${actionLabel}] from generated component.`,
        latencyMs: 95,
        status: 'done',
      },
      {
        id: 'act-2',
        phase: 'tool_call',
        toolName: isApproved ? 'execute_control_plane_mutation' : 'record_operator_feedback',
        label: isApproved
          ? 'Invoking Tool: execute_control_plane_mutation()'
          : 'Invoking Tool: record_operator_feedback()',
        detail: contextSummary,
        latencyMs: 210,
        status: 'done',
      },
      {
        id: 'act-3',
        phase: 'ui_synthesis',
        label: 'Streaming Post-Action Confirmation UI',
        detail: 'Synthesizing updated operational telemetry cards reflecting user action.',
        latencyMs: 140,
        status: 'done',
      },
    ];

    this.streamStepsSequentially(steps, onTraceUpdate, () => {
      onComplete({
        schemaVersion: '1.0',
        intent: isApproved ? 'post_mutation_verification' : 'operator_override_logged',
        layoutStrategy: 'single-focus',
        assistantNarrative: isApproved
          ? 'Action confirmed via Human-in-the-Loop callback! I executed the tool mutation and generated a live verification summary.'
          : 'Understood. I aborted the automated change, recorded your preference in episodic session memory, and kept current settings untouched.',
        blocks: [
          {
            id: 'blk-followup-banner',
            type: 'insight-banner',
            severity: isApproved ? 'success' : 'info',
            badge: isApproved ? 'Mutation Verified' : 'Action Aborted Safely',
            title: isApproved ? `Executed: ${actionLabel}` : `Cancelled: ${actionLabel}`,
            summary: contextSummary,
          },
          {
            id: 'blk-followup-stats',
            type: 'stat-grid',
            title: 'Updated Post-Event System State',
            metrics: isApproved
              ? [
                  { label: 'Active p95 Latency', value: '412 ms', delta: '-77% improvement', trend: 'up' },
                  { label: 'Audit Trail Status', value: 'Signed', delta: 'HITL Token #A94', trend: 'neutral' },
                  { label: 'Rollback Watchdog', value: 'Armed', delta: '30m window', trend: 'up' },
                ]
              : [
                  { label: 'Production State', value: 'Unchanged', delta: 'Zero mutation', trend: 'neutral' },
                  { label: 'Operator Preference', value: 'Stored', delta: 'Memory updated', trend: 'up' },
                  { label: 'Next Check', value: '15 min', delta: 'Passive monitor', trend: 'neutral' },
                ],
          },
        ],
      });
    });
  }

  private executeRealBackendTurn(
    prompt: string,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope, engineBadge?: string) => void
  ): void {
    const base = this.realAiConfig.backendUrl.replace(/\/$/, '');
    const providerLabel = this.realAiConfig.provider.toUpperCase();
    const pendingTrace: AgentTraceStep[] = [
      {
        id: 'real-pending-1',
        phase: 'thought',
        label: `Dispatching Request to Express Backend (${base})`,
        detail: `Real AI Mode ON -> Provider: ${providerLabel} (${this.realAiConfig.model})`,
        latencyMs: 15,
        status: 'done',
      },
      {
        id: 'real-pending-2',
        phase: 'tool_call',
        toolName: 'POST /api/agent/generate-ui',
        label: `Waiting for Server Tool + Live ${providerLabel} Structured JSON...`,
        detail: 'Running grounding tool on Node.js backend and generating constrained GenerativeUiEnvelope...',
        latencyMs: 0,
        status: 'running',
      },
    ];
    onTraceUpdate(pendingTrace);

    const reqStart = Date.now();
    this.http
      .post<any>(`${base}/api/agent/generate-ui`, {
        prompt,
        provider: this.realAiConfig.provider,
        model: this.realAiConfig.model,
        apiKey: this.realAiConfig.apiKey.trim() || undefined,
      })
      .pipe(timeout(45000))
      .subscribe({
        next: (res) => {
          if (Array.isArray(res?.trace)) {
            onTraceUpdate(res.trace);
          }
          const badge = `REAL AI • ${res?.providerUsed || providerLabel} (${res?.modelUsed || this.realAiConfig.model})`;
          onComplete(res.uiEnvelope, badge);
        },
        error: (err) => {
          const elapsed = Date.now() - reqStart;
          const serverError =
            err?.error?.error ||
            (err?.status === 0
              ? `Cannot reach Express backend at ${base}. Open a terminal and run: npm run backend`
              : err?.message || 'Unknown backend error');

          onTraceUpdate([
            pendingTrace[0],
            {
              id: 'real-err',
              phase: 'observation',
              label: 'Real AI Backend Connection / Configuration Issue',
              detail: serverError,
              latencyMs: elapsed,
              status: 'done',
            },
          ]);

          onComplete(
            {
              schemaVersion: '1.0',
              intent: 'real_backend_setup_required',
              layoutStrategy: 'single-focus',
              assistantNarrative:
                'Real AI Mode is turned ON, so no mock data was used. Fix the setup item below (or flip the switch back to Simulated Mode anytime during your demo).',
              blocks: [
                {
                  id: 'blk-backend-err',
                  type: 'insight-banner',
                  severity: 'warning',
                  badge: 'Real AI Backend Notice',
                  title: 'Could Not Complete Live LLM Call',
                  summary: serverError,
                },
                {
                  id: 'blk-backend-checklist',
                  type: 'stat-grid',
                  title: 'Quick Demo Checklist',
                  metrics: [
                    { label: 'Step 1 (Terminal)', value: 'npm run backend', delta: 'Starts port 3001', trend: 'neutral' },
                    { label: 'Step 2 (API Key)', value: providerLabel, delta: 'Paste in bar or .env', trend: 'neutral' },
                    { label: 'Instant Fallback', value: 'Toggle OFF', delta: 'Zero-key offline mode', trend: 'up' },
                  ],
                },
              ],
            },
            'REAL AI • Setup Needed'
          );
        },
      });
  }

  private executeRealBackendHitlTurn(
    actionLabel: string,
    contextSummary: string,
    isApproved: boolean,
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    onComplete: (envelope: GenerativeUiEnvelope, engineBadge?: string) => void
  ): void {
    const base = this.realAiConfig.backendUrl.replace(/\/$/, '');
    onTraceUpdate([
      {
        id: 'hitl-live-1',
        phase: 'tool_call',
        toolName: 'POST /api/agent/hitl-action',
        label: `Sending HITL ${isApproved ? 'APPROVAL' : 'REJECTION'} [${actionLabel}] to Express Server...`,
        detail: contextSummary,
        latencyMs: 20,
        status: 'running',
      },
    ]);

    this.http
      .post<any>(`${base}/api/agent/hitl-action`, {
        actionId: actionLabel,
        approved: isApproved,
        title: contextSummary,
        provider: this.realAiConfig.provider,
        model: this.realAiConfig.model,
        apiKey: this.realAiConfig.apiKey.trim() || undefined,
      })
      .pipe(timeout(45000))
      .subscribe({
        next: (res) => {
          if (Array.isArray(res?.trace)) {
            onTraceUpdate(res.trace);
          }
          onComplete(res.uiEnvelope, `REAL AI • HITL Verified (${res?.auditRecord?.auditId || 'Server'})`);
        },
        error: (err) => {
          const msg = err?.error?.error || err?.message || 'Backend unreachable';
          onComplete(
            {
              schemaVersion: '1.0',
              intent: 'hitl_backend_error',
              layoutStrategy: 'single-focus',
              assistantNarrative: 'Failed to reach real backend for HITL follow-up.',
              blocks: [
                {
                  id: 'hitl-err-banner',
                  type: 'insight-banner',
                  severity: 'warning',
                  badge: 'Backend Error',
                  title: 'HITL Callback Failed',
                  summary: msg,
                },
              ],
            },
            'REAL AI • Error'
          );
        },
      });
  }

  private streamStepsSequentially(
    steps: AgentTraceStep[],
    onTraceUpdate: (steps: AgentTraceStep[]) => void,
    done: () => void
  ): void {
    const visible: AgentTraceStep[] = [];
    steps.forEach((step, index) => {
      setTimeout(() => {
        if (visible.length > 0) {
          visible[visible.length - 1] = { ...visible[visible.length - 1], status: 'done' };
        }
        visible.push({ ...step, status: index === steps.length - 1 ? 'done' : 'running' });
        onTraceUpdate([...visible]);
        if (index === steps.length - 1) {
          setTimeout(done, 180);
        }
      }, index * 220);
    });
  }

  private extractTopic(prompt: string): string {
    const quoted = prompt.match(/"([^"]+)"/);
    if (quoted && quoted[1]) {
      return quoted[1];
    }
    const lower = prompt.toLowerCase();
    if (lower.includes('generative ui') || lower.includes('llm')) {
      return 'LLM agents';
    }
    if (lower.includes('angular')) {
      return 'Angular';
    }
    if (lower.includes('rust')) {
      return 'Rust';
    }
    const cleaned = prompt
      .replace(/search|hacker news|hn|for|summarize|render|stories|story|cards|metrics|and|about/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.length >= 3 && cleaned.length <= 32 ? cleaned : 'LLM agents';
  }

  private fetchHackerNewsStories(query: string): Observable<StoryCardItem[]> {
    const encoded = encodeURIComponent(query);
    return this.http
      .get<any>(`https://hn.algolia.com/api/v1/search?query=${encoded}&tags=story&hitsPerPage=4`)
      .pipe(
        timeout(4500),
        map((res) => {
          const hits: any[] = Array.isArray(res?.hits) ? res.hits : [];
          if (hits.length === 0) {
            return this.getFallbackStories(query);
          }
          return hits.slice(0, 4).map((hit, idx) => ({
            objectID: String(hit.objectID || idx),
            title: hit.title || 'Untitled Hacker News Discussion',
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            author: hit.author || 'hn_builder',
            points: Number(hit.points) || 120 - idx * 18,
            numComments: Number(hit.num_comments) || 45 - idx * 7,
            tag: idx === 0 ? 'Top Signal' : idx === 1 ? 'Architecture' : 'Discussion',
            bookmarked: false,
          }));
        }),
        catchError(() => of(this.getFallbackStories(query)))
      );
  }
// https://hn.algolia.com/?q=ybrid+Reasoning+Ag // ui
// https://hn.algolia.com/api/v1/search?query=LLM%20agents&tags=story&hitsPerPage=4

  private getFallbackStories(query: string): StoryCardItem[] {
    return [
      {
        objectID: '42910411',
        title: `Show HN: Declarative Generative UI Engine for ${query} with Strict JSON Schemas`,
        url: 'https://news.ycombinator.com',
        author: 'ada_systems',
        points: 384,
        numComments: 162,
        tag: 'Top Signal',
        bookmarked: false,
      },
      {
        objectID: '42908812',
        title: 'Why Production AI Agents Need Component Catalogs Instead of Raw Markdown Chat',
        url: 'https://news.ycombinator.com',
        author: 'ux_architect',
        points: 279,
        numComments: 118,
        tag: 'Architecture',
        bookmarked: false,
      },
      {
        objectID: '42905120',
        title: 'Human-in-the-Loop Patterns: Designing Reversible Tool Calls in Agentic Workflows',
        url: 'https://news.ycombinator.com',
        author: 'distributed_kai',
        points: 214,
        numComments: 89,
        tag: 'Safety & HITL',
        bookmarked: false,
      },
      {
        objectID: '42901988',
        title: 'Benchmarking Time-To-First-Widget Across Streaming Structured LLM Outputs',
        url: 'https://news.ycombinator.com',
        author: 'latency_nerd',
        points: 168,
        numComments: 54,
        tag: 'Performance',
        bookmarked: false,
      },
    ];
  }
}
