import { MemoryClientError } from '../../http/errors/throwable-error';
import { RawResponse } from '../../http/utils/fetcher';

export class UnsupportedMediaTypeError extends MemoryClientError {
  public declare readonly body: string;

  constructor(body: string, rawResponse?: RawResponse) {
    super({ message: 'UnsupportedMediaTypeError', statusCode: 415, body, rawResponse });
    Object.setPrototypeOf(this, new.target.prototype);
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }

    this.name = 'UnsupportedMediaTypeError';
  }
}
