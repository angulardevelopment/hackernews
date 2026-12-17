/**
 * ============================================================================
 * FILE 4 OF 4: generative-ui-demo.component.ts (THE MAIN STUDIO & GUIDE SHELL)
 * ============================================================================
 *
 * PLAIN-ENGLISH SUMMARY:
 * This is the top-level screen component (`<app-generative-ui-demo>`).
 * It gives you 3 easy views:
 *   1. 'guide'        -> Start Here! Visual 4-file walkthrough + Plain-English AI Glossary.
 *   2. 'studio'       -> Live interactive Agentic UI playground (with Beginner Hints!).
 *   3. 'architecture' -> Deep-dive architectural reference patterns.
 * ============================================================================
 */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgenticEngineService } from './agentic-engine.service';
import {
  AgentTurn,
  AiGlossaryTerm,
  ArchitecturePatternCard,
  BackendHealthStatus,
  LlmProviderId,
  ProjectFileWalkthrough,
  PromptScenario,
  RealAiConfig,
  UiInteractionEvent,
} from './generative-ui.models';
import { DynamicUiRendererComponent } from './dynamic-ui-renderer/dynamic-ui-renderer.component';
import { LearningGuideComponent } from './learning-guide/learning-guide.component';

@Component({
  selector: 'app-generative-ui-demo',
  standalone: true,
  imports: [CommonModule, FormsModule, DynamicUiRendererComponent, LearningGuideComponent],
  templateUrl: './generative-ui-demo.component.html',
  styleUrls: ['./generative-ui-demo.component.scss'],
})
export class GenerativeUiDemoComponent implements OnInit {
  activeView: 'guide' | 'studio' | 'architecture' = 'studio';
  inspectorTab: 'schema' | 'catalog' | 'events' = 'schema';
  showBeginnerHints = true;

  promptInput = '';
  isAgentBusy = false;
  turns: AgentTurn[] = [];
  selectedTurnId = '';

  isEditingSchema = false;
  editableSchemaText = '';
  schemaEditError = '';

  eventBusLogs: { time: string; summary: string }[] = [];

  scenarios: PromptScenario[] = [];
  architecturePatterns: ArchitecturePatternCard[] = [];
  registeredCatalog: { type: string; role: string }[] = [];
  walkthroughSteps: ProjectFileWalkthrough[] = [];
  glossaryTerms: AiGlossaryTerm[] = [];

  backendHealth: BackendHealthStatus = {
    checking: false,
    online: false,
    geminiEnvConfigured: false,
    openaiEnvConfigured: false,
    message: 'Simulated Demo Mode active (Zero setup required)',
  };

  showAiConfigDrawer = false;

  constructor(private agentEngine: AgenticEngineService) {
    this.scenarios = this.agentEngine.scenarios;
    this.architecturePatterns = this.agentEngine.architecturePatterns;
    this.registeredCatalog = this.agentEngine.registeredCatalog;
    this.walkthroughSteps = this.agentEngine.projectWalkthroughSteps;
    this.glossaryTerms = this.agentEngine.aiGlossaryTerms;
  }

  get realAiConfig(): RealAiConfig {
    return this.agentEngine.realAiConfig;
  }

  toggleRealAiMode(): void {
    this.realAiConfig.enabled = !this.realAiConfig.enabled;
    if (this.realAiConfig.enabled) {
      this.showAiConfigDrawer = true;
      this.refreshBackendHealth();
      this.logEvent(
        `Switched to REAL AI BACKEND mode (${this.realAiConfig.provider.toUpperCase()} • ${this.realAiConfig.model})`
      );
    } else {
      this.logEvent('Switched to SIMULATED OFFLINE DEMO mode');
    }
  }

  onProviderChange(provider: LlmProviderId): void {
    this.realAiConfig.provider = provider;
    this.realAiConfig.model = this.agentEngine.defaultModelsByProvider[provider];
  }

  refreshBackendHealth(): void {
    this.backendHealth = { ...this.backendHealth, checking: true };
    this.agentEngine.checkBackendHealth().subscribe((status) => {
      this.backendHealth = status;
    });
  }

  ngOnInit(): void {
    // Auto-launch the first scenario on startup so the user immediately sees Generative UI in action
    this.runScenario(this.scenarios[0]);
  }

  get inspectedTurn(): AgentTurn | null {
    if (this.turns.length === 0) {
      return null;
    }
    return this.turns.find((t) => t.id === this.selectedTurnId) || this.turns[0];
  }

  get formattedInspectedSchema(): string {
    const envelope = this.inspectedTurn?.uiEnvelope;
    if (!envelope) {
      return '// Waiting for LLM structured schema synthesis...';
    }
    return JSON.stringify(envelope, null, 2);
  }

  runScenario(scenario: PromptScenario): void {
    this.activeView = 'studio';
    this.promptInput = scenario.prompt;
    this.submitPrompt();
  }

  runScenarioById(scenarioId: string): void {
    const match = this.scenarios.find((s) => s.id === scenarioId) || this.scenarios[0];
    this.runScenario(match);
  }

  toggleBeginnerHints(): void {
    this.showBeginnerHints = !this.showBeginnerHints;
  }

  tryPatternInStudio(patternIndex: number): void {
    const mappedScenario = this.scenarios[patternIndex % this.scenarios.length];
    this.runScenario(mappedScenario);
  }

  submitPrompt(): void {
    const cleanPrompt = this.promptInput.trim();
    if (!cleanPrompt || this.isAgentBusy) {
      return;
    }

    const turnId = 'turn-' + Date.now();
    const isRealMode = this.realAiConfig.enabled;
    const newTurn: AgentTurn = {
      id: turnId,
      userPrompt: cleanPrompt,
      timestamp: this.formatNow(),
      isStreaming: true,
      isRealAi: isRealMode,
      engineBadge: isRealMode
        ? `REAL AI • ${this.realAiConfig.provider.toUpperCase()} (${this.realAiConfig.model})`
        : 'SIMULATED DEMO AGENT',
      trace: [],
      uiEnvelope: null,
    };

    this.turns = [newTurn, ...this.turns];
    this.selectedTurnId = turnId;
    this.isAgentBusy = true;
    this.isEditingSchema = false;
    this.promptInput = '';

    this.logEvent(
      `Prompt submitted [${isRealMode ? 'REAL AI' : 'SIMULATED'}] -> ReAct loop started (${turnId})`
    );

    this.agentEngine.runAgentTurn(
      cleanPrompt,
      (steps) => {
        newTurn.trace = steps;
      },
      (envelope, engineBadge) => {
        newTurn.uiEnvelope = envelope;
        if (engineBadge) {
          newTurn.engineBadge = engineBadge;
        }
        newTurn.isStreaming = false;
        this.isAgentBusy = false;
        this.logEvent(
          `Synthesized GenerativeUiEnvelope [${envelope.intent}] with ${envelope.blocks.length} typed widgets`
        );
      }
    );
  }

  handleUiInteraction(event: UiInteractionEvent): void {
    if (event.eventType === 'bookmark_story') {
      const state = event.payload['bookmarked'] ? 'Saved' : 'Removed';
      this.logEvent(
        `UI Memory Event: ${state} story "${event.payload['storyTitle']}" in session context`
      );
      return;
    }

    if (this.isAgentBusy) {
      return;
    }

    if (event.eventType === 'approve_plan' || event.eventType === 'reject_plan') {
      const approved = event.eventType === 'approve_plan';
      const actionId = event.payload['actionId'];
      this.logEvent(
        `HITL Callback -> ${approved ? 'APPROVED' : 'REJECTED'} [${actionId}] dispatched back to Agent`
      );

      const followUpId = 'turn-' + Date.now();
      const isRealMode = this.realAiConfig.enabled;
      const followUpTurn: AgentTurn = {
        id: followUpId,
        userPrompt: `[UI Action Callback] ${approved ? 'Approve' : 'Reject'} ${actionId} (${event.payload['title']})`,
        timestamp: this.formatNow(),
        isStreaming: true,
        isRealAi: isRealMode,
        engineBadge: isRealMode ? 'REAL AI • HITL Callback' : 'SIMULATED DEMO AGENT',
        trace: [],
        uiEnvelope: null,
      };

      this.turns = [followUpTurn, ...this.turns];
      this.selectedTurnId = followUpId;
      this.isAgentBusy = true;

      this.agentEngine.runFollowUpActionTurn(
        actionId,
        approved
          ? `Applied parameters for "${event.payload['title']}" and verified health metrics.`
          : `Operator declined "${event.payload['title']}"; rolled back proposed plan.`,
        approved,
        (steps) => {
          followUpTurn.trace = steps;
        },
        (envelope, engineBadge) => {
          followUpTurn.uiEnvelope = envelope;
          if (engineBadge) {
            followUpTurn.engineBadge = engineBadge;
          }
          followUpTurn.isStreaming = false;
          this.isAgentBusy = false;
        }
      );
      return;
    }

    if (event.eventType === 'deep_dive_story') {
      const storyTitle = event.payload['storyTitle'];
      this.logEvent(`Story Card Action -> Requested architectural brief on "${storyTitle}"`);
      this.promptInput = `Analyze architectural takeaways and FinOps implications for: "${storyTitle}"`;
      this.submitPrompt();
    }
  }

  selectTurnForInspection(turnId: string): void {
    this.selectedTurnId = turnId;
    this.isEditingSchema = false;
    this.schemaEditError = '';
  }

  startSchemaEdit(): void {
    if (!this.inspectedTurn?.uiEnvelope) {
      return;
    }
    this.editableSchemaText = JSON.stringify(this.inspectedTurn.uiEnvelope, null, 2);
    this.schemaEditError = '';
    this.isEditingSchema = true;
  }

  cancelSchemaEdit(): void {
    this.isEditingSchema = false;
    this.schemaEditError = '';
  }

  applySchemaPatch(): void {
    const target = this.inspectedTurn;
    if (!target) {
      return;
    }
    try {
      const parsed = JSON.parse(this.editableSchemaText);
      if (!parsed || !Array.isArray(parsed.blocks)) {
        this.schemaEditError = 'Invalid envelope: root JSON must include a "blocks" array.';
        return;
      }
      target.uiEnvelope = parsed;
      this.isEditingSchema = false;
      this.schemaEditError = '';
      this.logEvent(`Live JSON Schema patched manually on ${target.id} -> Angular view re-rendered`);
    } catch (err: any) {
      this.schemaEditError = 'JSON Parse Error: ' + (err?.message || 'Malformed JSON');
    }
  }

  clearWorkspace(): void {
    if (this.isAgentBusy) {
      return;
    }
    this.turns = [];
    this.selectedTurnId = '';
    this.isEditingSchema = false;
    this.logEvent('Cleared session turns');
  }

  private logEvent(summary: string): void {
    this.eventBusLogs = [{ time: this.formatNow(), summary }, ...this.eventBusLogs.slice(0, 24)];
  }

  private formatNow(): string {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
