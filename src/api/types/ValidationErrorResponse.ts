import * as core from '../../core';
import {
  ValidationErrorResponseSuccess,
  validationErrorResponseSuccess,
} from './ValidationErrorResponseSuccess';
import {
  ValidationErrorResponseErrorItem,
  validationErrorResponseErrorItem,
  validationErrorResponseErrorItemRequest,
  validationErrorResponseErrorItemResponse,
} from './ValidationErrorResponseErrorItem';
import { ValidationErrorResponseError } from './ValidationErrorResponseError';
import { ValidationErrorResponseErrorItemPath } from './ValidationErrorResponseErrorItemPath';
import { ValidationErrorResponseErrorItemPathItem } from './ValidationErrorResponseErrorItemPathItem';

export const validationErrorResponse = core.cast.identity<ValidationErrorResponse>();

export interface ValidationErrorResponse {
  success: ValidationErrorResponseSuccess;
  error: ValidationErrorResponseErrorItem[];
  data?: any;
}

export const validationErrorResponseResponse = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    const __declaredKeys = new Set<string>(['success', 'error', 'data']);
    const __extras: { [key: string]: unknown } = {};
    for (const __key of globalThis.Object.keys(raw as object)) {
      if (!__declaredKeys.has(__key)) {
        __extras[__key] = (raw as { [key: string]: unknown })[__key];
      }
    }
    return {
      ...__extras,
      success: raw['success'],
      error: Array.isArray(raw['error'])
        ? (raw['error'] as any[]).map((v: any) =>
            v == null ? v : validationErrorResponseErrorItemResponse.parse(v),
          )
        : (raw['error'] as any),
      data: raw['data'],
    };
  },
  ['success', 'error'],
);

export const validationErrorResponseRequest = core.cast.object(
  (raw: any): any => {
    if (raw === null || raw === undefined) {
      return raw;
    }
    return {
      success: raw['success'],
      error: Array.isArray(raw['error'])
        ? (raw['error'] as any[]).map((v: any) =>
            v == null ? v : validationErrorResponseErrorItemRequest.parse(v),
          )
        : (raw['error'] as any),
      data: raw['data'],
    };
  },
  ['success', 'error'],
);

export namespace ValidationErrorResponse {
  export type Success = ValidationErrorResponseSuccess;
  export type Error_ = ValidationErrorResponseError;
  export namespace Error_ {
    export type Item = ValidationErrorResponseErrorItem;
    export namespace Item {
      export type Path = ValidationErrorResponseErrorItemPath;
      export namespace Path {
        export type Item = ValidationErrorResponseErrorItemPathItem;
      }
    }
  }
}
