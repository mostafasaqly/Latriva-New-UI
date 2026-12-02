import type { Language } from '@core/i18n/language.service';

/** What the student asks a Last Night Review for. No chapters means the whole book. */
export interface ReviewRequest {
  readonly bookId: string;
  readonly chapterIds: readonly string[];
  readonly language: Language;
}

/**
 * Look of a flowchart box: where the process starts, a step, something made along the way,
 * or a final result.
 */
export type FlowKind = 'input' | 'step' | 'product' | 'result';

export interface ReviewConcept {
  readonly title: string;
  readonly text: string;
}

export interface ReviewFact {
  readonly text: string;
  /** Number of the chapter the fact comes from. */
  readonly chapter: number;
}

export interface ReviewDefinition {
  readonly term: string;
  readonly text: string;
}

export interface FlowNode {
  readonly label: string;
  readonly kind: FlowKind;
}

/** Review content of one chapter, in one language. */
export interface ChapterReview {
  readonly concepts: readonly ReviewConcept[];
  readonly facts: readonly Omit<ReviewFact, 'chapter'>[];
  readonly definitions: readonly ReviewDefinition[];
  readonly recap: string;
  readonly flow: readonly FlowNode[];
}

/** A generated revision sheet. */
export interface ReviewSheet extends ReviewRequest {
  readonly concepts: readonly ReviewConcept[];
  readonly facts: readonly ReviewFact[];
  readonly definitions: readonly ReviewDefinition[];
  readonly recap: string;
  readonly flow: readonly FlowNode[];
}
