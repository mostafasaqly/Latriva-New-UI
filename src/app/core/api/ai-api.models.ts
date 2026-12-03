/**
 * Shapes of the Latriva AI service (FastAPI, `/docs` on the server). Field names are the
 * server's own (snake_case); the data services map them to the app's models.
 */

export interface AiUser {
  readonly phone: string;
  readonly name: string;
  readonly created_at?: string;
}

export interface AiSession {
  readonly id: string;
  readonly phone: string;
  readonly name: string;
  readonly created_at: string;
  readonly updated_at: string;
}

export interface AiMessage {
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly timestamp: string;
}

/** One chapter of `GET /books/{book}/chapters`. No book has chapters yet, so field names are a guess. */
export interface AiChapter {
  readonly chapter_number?: number;
  readonly number?: number;
  readonly chapter_title?: string;
  readonly title?: string;
}

export interface AiChapters {
  readonly book_name: string;
  readonly total_chapters: number;
  readonly chapters: readonly (AiChapter | string)[];
}

/** `GET /books/{book}/chapters/chunk-count`. */
export interface AiChunkCount {
  readonly book_name: string;
  readonly available_chunks: number;
}

export interface AskRequest {
  readonly question: string;
  readonly selected_books: readonly string[];
  /** Earlier messages of the conversation: the server does not keep them for the model. */
  readonly history: readonly { readonly role: string; readonly content: string }[];
  readonly session_id?: string;
  readonly use_general_knowledge: boolean;
  readonly phone?: string;
}

export interface AskResponse {
  readonly answer: string;
  /** Book names. */
  readonly sources: readonly string[];
  readonly from_books: boolean;
}

/** One event of `POST /ask/stream`. */
export type AskStreamEvent =
  | { readonly type: 'meta'; readonly sources: readonly string[]; readonly fromBooks: boolean }
  | { readonly type: 'token'; readonly token: string };

export interface AiQuizQuestion {
  readonly id: number;
  readonly book_name: string;
  readonly page: string;
  readonly question: string;
  /** "A) ...", "B) ...". */
  readonly options: readonly string[];
}

export interface AiQuiz {
  readonly quiz_session_id: string;
  readonly difficulty: string;
  readonly total_questions: number;
  readonly selected_chapters?: readonly number[];
  readonly weak_points_used?: number;
  readonly questions: readonly AiQuizQuestion[];
}

export interface QuizGenerateRequest {
  readonly phone: string;
  readonly selected_books: readonly string[];
  /** Chapter numbers; empty = the whole books. */
  readonly selected_chapters: readonly number[];
  readonly num_questions: number;
  readonly difficulty: string;
}

export interface QuizEvaluateRequest {
  readonly quiz_session_id: string;
  readonly question_id: number;
  /** Option letter, e.g. "B". */
  readonly student_answer: string;
}

export interface QuizEvaluation {
  readonly question_id: number;
  readonly is_correct: boolean;
  /** Full option text, e.g. "B) ...". */
  readonly correct_answer: string;
  readonly explanation: string;
}

export interface AiQuizResults {
  readonly quiz_session_id: string;
  readonly status: string;
  readonly difficulty: string;
  readonly selected_books: readonly string[];
  readonly total_questions: number;
  readonly answered: number;
  readonly correct: number;
  readonly score_percentage: number;
  readonly questions: readonly (AiQuizQuestion & {
    readonly correct_answer?: string;
    readonly student_answer?: string | null;
    readonly is_correct?: boolean | null;
    readonly explanation?: string | null;
  })[];
}

export interface WeakPointQuizRequest {
  readonly phone: string;
  readonly num_questions: number;
  readonly difficulty: string;
  readonly max_weak_points: number;
}

export interface AiWeakPoint {
  readonly id: number;
  readonly phone: string;
  /** "quiz_failure" | "rag_query". */
  readonly source: string;
  readonly book_name: string;
  readonly page: string;
  readonly chapter_title: string | null;
  readonly chapter_number: number | null;
  readonly original_question: string;
  readonly fail_count: number;
  readonly pass_count: number;
  readonly last_seen: string;
  readonly created_at: string;
}

export interface AiWeakPoints {
  readonly phone: string;
  readonly total: number;
  readonly weak_points: readonly AiWeakPoint[];
}

export interface AiReviewContent {
  readonly key_concepts: readonly { readonly title: string; readonly summary: string }[];
  readonly high_yield_facts: readonly string[];
  /** Term -> definition. */
  readonly definitions: Readonly<Record<string, string>>;
  readonly quick_recap: string;
}

export interface AiReview {
  readonly book_name: string;
  /** 0 = the whole book. */
  readonly chapter_number: number;
  readonly chapter_title: string;
  readonly language: string;
  readonly content: AiReviewContent;
  readonly cached?: boolean;
}

/** `GET /books/{book}/reviews`: the reviews written so far, in one language. */
export interface AiReviews {
  readonly book_name: string;
  readonly language: string;
  readonly total: number;
  readonly reviews: readonly AiReview[];
}

/**
 * One row of `GET /users/{phone}/weak-chapters`. The server only lists weak points that have a
 * chapter number, and no book has chapters yet, so the list has always come back empty: the
 * field names besides the book and chapter are a guess, and every one is optional.
 */
export interface AiWeakChapter {
  readonly book_name?: string;
  readonly chapter_number?: number | null;
  readonly chapter_title?: string | null;
  readonly fail_count?: number;
  readonly total_fails?: number;
  readonly total_failures?: number;
}

export interface AiWeakChapters {
  readonly phone: string;
  readonly total: number;
  readonly weak_chapters: readonly AiWeakChapter[];
}
