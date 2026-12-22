import * as core from '../../core';

export const validationErrorResponseSuccess = core.cast.identity<ValidationErrorResponseSuccess>();

export type ValidationErrorResponseSuccess = false;
