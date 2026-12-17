/**
 * ============================================================================
 * BONUS EDUCATIONAL COMPONENT: learning-guide.component.ts
 * ============================================================================
 *
 * PLAIN-ENGLISH SUMMARY:
 * Renders an interactive "Start Here" onboarding guide inside the app so anyone
 * new to Generative UI, Angular dynamic rendering, or AI Agent terms (ReAct,
 * HITL, Tool Calling, JSON Schema) can understand the whole project in 2 minutes.
 * ============================================================================
 */
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiGlossaryTerm, ProjectFileWalkthrough } from '../generative-ui.models';

@Component({
  selector: 'app-learning-guide',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './learning-guide.component.html',
  styleUrls: ['./learning-guide.component.scss'],
})
export class LearningGuideComponent {
  @Input() walkthroughSteps: ProjectFileWalkthrough[] = [];
  @Input() glossaryTerms: AiGlossaryTerm[] = [];
  @Output() launchScenarioById = new EventEmitter<string>();

  activeStepIndex = 0;
  glossarySearch = '';

  get activeStep(): ProjectFileWalkthrough | null {
    return this.walkthroughSteps[this.activeStepIndex] || null;
  }

  get filteredGlossary(): AiGlossaryTerm[] {
    const q = this.glossarySearch.trim().toLowerCase();
    if (!q) {
      return this.glossaryTerms;
    }
    return this.glossaryTerms.filter(
      (item) =>
        item.term.toLowerCase().includes(q) ||
        item.plainEnglish.toLowerCase().includes(q) ||
        item.shortTag.toLowerCase().includes(q) ||
        item.realWorldAnalogy.toLowerCase().includes(q)
    );
  }

  selectStep(index: number): void {
    this.activeStepIndex = index;
  }

  onTryLiveDemo(scenarioId?: string): void {
    if (scenarioId) {
      this.launchScenarioById.emit(scenarioId);
    }
  }
}
