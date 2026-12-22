import * as core from '../../core';

export const errorResponse = core.cast.identity<ErrorResponse>();

export interface ErrorResponse {
  error: string;
  details?: string;
}

export const errorResponseResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>(['error', 'details']);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return { ...__extras, error: raw['error'], details: raw['details'] };
  },
  ['error'],
);

export const errorResponseRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return { error: raw['error'], details: raw['details'] };
  },
  ['error'],
);
