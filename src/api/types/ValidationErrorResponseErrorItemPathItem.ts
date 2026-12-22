import * as core from '../../core';

/**
 * Cast schema for the ValidationErrorResponseErrorItemPathItem model — a bare identity (see cast.ts): no
 * rename is ever needed on a union/complex model across the real serde-off roster.
 */
export const validationErrorResponseErrorItemPathItem =
  core.cast.identity<ValidationErrorResponseErrorItemPathItem>();

export type ValidationErrorResponseErrorItemPathItem = string | number;

export const validationErrorResponseErrorItemPathItemResponse =
  core.cast.identity<ValidationErrorResponseErrorItemPathItem>();

export const validationErrorResponseErrorItemPathItemRequest =
  core.cast.identity<ValidationErrorResponseErrorItemPathItem>();
