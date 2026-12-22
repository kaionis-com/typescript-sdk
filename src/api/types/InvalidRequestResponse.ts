import {
  ValidationErrorResponse,
  validationErrorResponseResponse,
} from './ValidationErrorResponse';
import { ErrorResponse, errorResponseResponse } from './ErrorResponse';

export type InvalidRequestResponse = ValidationErrorResponse | ErrorResponse;
