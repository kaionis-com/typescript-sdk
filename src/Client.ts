import { MemoryClientEnvironment } from './http/environment';
import {
  BaseClientOptions,
  BaseRequestOptions,
  NormalizedClientOptions,
  core,
  normalizeClientOptions,
} from './http/types';
import { Supplier } from './http/utils/supplier';
import { makePassthroughRequest } from './http/utils/passthrough-request';
import { resolveAuthHeaders } from './http/auth';
import { RUNTIME } from './http/utils/runtime';
import { FeedbackClient } from './api/resources/feedback';

export declare namespace MemoryClient {
  export type Options = BaseClientOptions;
  export interface RequestOptions extends BaseRequestOptions {}
}

export class MemoryClient {
  protected readonly _options: NormalizedClientOptions<BaseClientOptions>;

  protected _feedback: FeedbackClient | undefined;

  constructor(options: BaseClientOptions) {
    this._options = normalizeClientOptions(options);
  }

  public get feedback(): FeedbackClient {
    return (this._feedback ??= new FeedbackClient(this._options));
  }

  /**
   * Escape hatch for calling an endpoint this SDK doesn't wrap: resolves `input` against the
   * configured baseUrl/environment, applies the SDK's default headers, auth, timeout, and retry
   * policy, and returns the raw `Response` — no request/response schema validation.
   */
  public async fetch(
    input: Request | string | URL,
    init?: RequestInit,
    requestOptions?: core.PassthroughRequest.RequestOptions,
  ): Promise<Response> {
    const resolvedAuthHeaders = await resolveAuthHeaders(
      this._options,
      async () => (await Supplier.get(this._options.token)) ?? process.env?.['KAIONIS_API_KEY'],
      'Bearer',
    );
    const identityHeaders = {
      'X-Fern-Language': 'JavaScript',
      'X-Fern-SDK-Name': '@kaionis/sdk',
      'X-Fern-SDK-Version': '0.0.1',
      'User-Agent': '@kaionis/sdk/0.0.1',
      'X-Fern-Runtime': RUNTIME.type,
      ...(RUNTIME.version !== undefined ? { 'X-Fern-Runtime-Version': RUNTIME.version } : {}),
    };
    return makePassthroughRequest(
      input,
      init,
      {
        baseUrl: this._options.baseUrl ?? this._options.environment,
        headers: { ...identityHeaders, ...this._options.headers },
        authHeaders: {
          ...resolvedAuthHeaders,
        },
        timeoutInSeconds: this._options.timeoutInSeconds,
        maxRetries: this._options.maxRetries,
        fetch: this._options.fetch,
        logging: this._options.logging,
      },
      requestOptions,
    );
  }
}
