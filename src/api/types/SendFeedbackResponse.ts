import * as core from '../../core';

/**
 * Accepted feedback submission
 */
export interface SendFeedbackResponse {
  /** Feedback reference */
  id: string;
  /** Submissions left for this organization until 00:00 UTC */
  remaining: number;
}

/**
 * Cast schema for the SendFeedbackResponse model — a bare identity (see cast.ts): this
 * export is never itself used for wire<->app rename, only referenced by name from other files.
 */
export const sendFeedbackResponse = core.cast.identity<SendFeedbackResponse>();

/**
 * Cast schema for mapping API responses to the SendFeedbackResponse application shape.
 * Renames wire keys to idiomatic property names; performs no validation (see cast.ts).
 */
export const sendFeedbackResponseResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>(['id', 'remaining']);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return { ...__extras, id: raw['id'], remaining: raw['remaining'] };
  },
  ['id', 'remaining'],
);

/**
 * Cast schema for mapping the SendFeedbackResponse application shape to API requests.
 * Renames idiomatic property names back to wire keys; performs no validation (see cast.ts).
 */
export const sendFeedbackResponseRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return { id: raw['id'], remaining: raw['remaining'] };
  },
  ['id', 'remaining'],
);
