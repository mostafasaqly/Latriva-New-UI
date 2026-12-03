/** Shapes of the "AI Chat with Books" page. The future API should return these. */

export interface Book {
  readonly id: string;
  readonly title: string;
}

/** Where in a book an answer came from. */
export interface SourceRef {
  readonly bookId: string;
  /** Unknown when the AI service only names the book. */
  readonly chapter?: number;
  readonly section?: string;
  readonly page?: number;
}

export interface AnswerStep {
  readonly title: string;
  readonly text: string;
}

interface MessageBase {
  readonly id: string;
}

export interface UserText extends MessageBase {
  readonly kind: 'user';
  readonly text: string;
}

export interface UserFile extends MessageBase {
  readonly kind: 'file';
  readonly name: string;
  /** Bytes. */
  readonly size: number;
}

/** Assistant answer: intro, optional numbered steps, closing line, sources. */
export interface AssistantAnswer extends MessageBase {
  readonly kind: 'answer';
  readonly intro: string;
  readonly steps?: readonly AnswerStep[];
  readonly outro?: string;
  readonly sources: readonly SourceRef[];
}

/** Assistant multiple-choice question, answered inside the chat. */
export interface AssistantQuiz extends MessageBase {
  readonly kind: 'quiz';
  readonly intro: string;
  readonly question: string;
  readonly options: readonly string[];
  readonly correctIndex: number;
  readonly source: SourceRef;
}

export type ChatMessage = UserText | UserFile | AssistantAnswer | AssistantQuiz;

export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly bookId: string;
  /** ISO date-time of the last message. */
  readonly updatedAt: string;
  readonly messages: readonly ChatMessage[];
}
