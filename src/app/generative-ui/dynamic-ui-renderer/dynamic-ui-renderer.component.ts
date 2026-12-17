/**
 * ============================================================================
 * FILE 3 OF 4: dynamic-ui-renderer.component.ts (THE "JSON-TO-UI TRANSLATOR")
 * ============================================================================
 *
 * PLAIN-ENGLISH SUMMARY:
 * This component receives the JSON UI recipe (`envelope`) created by the AI Agent
 * and renders real Angular widgets (`@switch (block.type)` in the HTML template).
 *
 * It ALSO sends user clicks (`@Output() uiAction`) BACK to the main demo component
 * when you click "Approve", "Reject", or "Ask Agent to Synthesize Brief"!
 * ============================================================================
 */
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  BarChartItem,
  GenerativeUiEnvelope,
  HitlApprovalBlock,
  StoryCardItem,
  UiInteractionEvent,
} from '../generative-ui.models';

@Component({
  selector: 'app-dynamic-ui-renderer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dynamic-ui-renderer.component.html',
  styleUrls: ['./dynamic-ui-renderer.component.scss'],
})
export class DynamicUiRendererComponent {
  @Input() turnId = '';
  @Input() envelope: GenerativeUiEnvelope | null = null;
  @Output() uiAction = new EventEmitter<UiInteractionEvent>();

  calculateBarWidth(bar: BarChartItem): number {
    if (!bar.maxValue || bar.maxValue <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(6, Math.round((bar.value / bar.maxValue) * 100)));
  }

  onHitlDecision(block: HitlApprovalBlock, approved: boolean): void {
    if (block.resolvedState) {
      return;
    }
    block.resolvedState = approved ? 'approved' : 'rejected';
    this.uiAction.emit({
      turnId: this.turnId,
      blockId: block.id,
      eventType: approved ? 'approve_plan' : 'reject_plan',
      payload: {
        actionId: block.actionId,
        title: block.title,
        parameters: block.parameters,
      },
    });
  }

  onToggleBookmark(blockId: string, story: StoryCardItem): void {
    story.bookmarked = !story.bookmarked;
    this.uiAction.emit({
      turnId: this.turnId,
      blockId,
      eventType: 'bookmark_story',
      payload: { storyTitle: story.title, bookmarked: story.bookmarked },
    });
  }

  onRequestAgentBrief(blockId: string, story: StoryCardItem): void {
    this.uiAction.emit({
      turnId: this.turnId,
      blockId,
      eventType: 'deep_dive_story',
      payload: {
        storyTitle: story.title,
        points: story.points,
        comments: story.numComments,
        author: story.author,
      },
    });
  }
}
