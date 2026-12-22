import * as core from '../../../../core';
import { FeedbackType, feedbackType } from '../../../types/FeedbackType';

/**
 * Bug report, feature request or documentation issue
 */
export interface SendFeedbackRequest {
  /** Kind of feedback */
  type: FeedbackType;
  /** One-line summary */
  title: string;
  /** What happened, with enough detail for an engineer to act on it */
  description: string;
  /** API operation the feedback is about */
  endpoint?: string;
  /** Request ID of a failing call, if there is one */
  requestId?: string;
  /** What you expected to happen */
  expected?: string;
  /** What actually happened */
  actual?: string;
  /** Agent, tool or SDK sending the feedback */
  client?: string;
  /** Where to reach you about this feedback */
  contactEmail?: string;
}

/**
 * Cast schema for the SendFeedbackRequest model — a bare identity (see cast.ts): this
 * export is never itself used for wire<->app rename, only referenced by name from other files.
 */
export const sendFeedbackRequest = core.cast.identity<SendFeedbackRequest>();

/**
 * Cast schema for mapping API responses to the SendFeedbackRequest application shape.
 * Renames wire keys to idiomatic property names; performs no validation (see cast.ts).
 */
export const sendFeedbackRequestResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>([
      'type',
      'title',
      'description',
      'endpoint',
      'requestId',
      'expected',
      'actual',
      'client',
      'contactEmail',
    ]);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return {
      ...__extras,
      type: raw['type'],
      title: raw['title'],
      description: raw['description'],
      endpoint: raw['endpoint'],
      requestId: raw['requestId'],
      expected: raw['expected'],
      actual: raw['actual'],
      client: raw['client'],
      contactEmail: raw['contactEmail'],
    };
  },
  ['type', 'title', 'description'],
);

/**
 * Cast schema for mapping the SendFeedbackRequest application shape to API requests.
 * Renames idiomatic property names back to wire keys; performs no validation (see cast.ts).
 */
export const sendFeedbackRequestRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return {
      type: raw['type'],
      title: raw['title'],
      description: raw['description'],
      endpoint: raw['endpoint'],
      requestId: raw['requestId'],
      expected: raw['expected'],
      actual: raw['actual'],
      client: raw['client'],
      contactEmail: raw['contactEmail'],
    };
  },
  ['type', 'title', 'description'],
);
