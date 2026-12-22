import * as core from '../../core';
import {
  ValidationErrorResponseErrorItemPathItem,
  validationErrorResponseErrorItemPathItem,
  validationErrorResponseErrorItemPathItemRequest,
  validationErrorResponseErrorItemPathItemResponse,
} from './ValidationErrorResponseErrorItemPathItem';
import { ValidationErrorResponseErrorItemPath } from './ValidationErrorResponseErrorItemPath';

export interface ValidationErrorResponseErrorItem {
  /** Validation issue message */
  message: string;
  /** Path to the invalid field */
  path?: ValidationErrorResponseErrorItemPathItem[];
}

export namespace ValidationErrorResponseErrorItem {
  export type Path = ValidationErrorResponseErrorItemPath;
  export namespace Path {
    export type Item = ValidationErrorResponseErrorItemPathItem;
  }
}

/**
 * Cast schema for the ValidationErrorResponseErrorItem model — a bare identity (see cast.ts): this
 * export is never itself used for wire<->app rename, only referenced by name from other files.
 */
export const validationErrorResponseErrorItem =
  core.cast.identity<ValidationErrorResponseErrorItem>();

/**
 * Cast schema for mapping API responses to the ValidationErrorResponseErrorItem application shape.
 * Renames wire keys to idiomatic property names; performs no validation (see cast.ts).
 */
export const validationErrorResponseErrorItemResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>(['message', 'path']);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return { ...__extras, message: raw['message'], path: raw['path'] };
  },
  ['message'],
);

/**
 * Cast schema for mapping the ValidationErrorResponseErrorItem application shape to API requests.
 * Renames idiomatic property names back to wire keys; performs no validation (see cast.ts).
 */
export const validationErrorResponseErrorItemRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return { message: raw['message'], path: raw['path'] };
  },
  ['message'],
);
