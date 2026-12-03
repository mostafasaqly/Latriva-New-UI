/** Shapes of the teacher / parent link requests. The future API should return these. */

export type LinkRequestStatus = 'pending' | 'approved' | 'rejected';

/** Why an admin turned a request down (translated on the page). */
export type RejectReason = 'notEnrolled' | 'noConsent' | 'notFound';

/** Parent's relationship to the child (translated on the page). */
export type Relationship = 'mother' | 'father' | 'guardian' | 'other';
export const RELATIONSHIPS: readonly Relationship[] = ['mother', 'father', 'guardian', 'other'];

export interface LinkRequest {
  readonly id: string;
  /** Student's full name as typed. */
  readonly name: string;
  /** Student's email or student ID. */
  readonly contact: string;
  /** Teacher: the class (e.g. "Grade 10 · Science A"); parent: a `Relationship`. */
  readonly target: string;
  readonly message?: string;
  /** ISO date-time the request was sent. */
  readonly at: string;
  readonly status: LinkRequestStatus;
  readonly reason?: RejectReason;
}

export type NewLinkRequest = Pick<LinkRequest, 'name' | 'contact' | 'target' | 'message'>;
