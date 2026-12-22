import * as core from '../../../../core';
import type * as MemoryClient1 from '../../..';
import { BaseService } from '../../../../services/base-service';
import {
  BaseClientOptions,
  BaseRequestOptions,
  ContentType,
  HttpResponse,
} from '../../../../http/types';
import { RequestBuilder } from '../../../../http/transport/request-builder';
import { SerializationStyle } from '../../../../http/serialization/base-serializer';
import { MemoryClientError } from '../../../../http/errors/throwable-error';
import { requireCredential, resolveAuthHeaders } from '../../../../http/auth';
import { HttpResponsePromise, WithRawResponse } from '../../../../http/response-promise';
import { Supplier, resolveHeaders } from '../../../../http/utils/supplier';
import { MemoryClientEnvironment } from '../../../../http/environment';
import { SendFeedbackRequest, sendFeedbackRequestRequest } from '../types/SendFeedbackRequest';
import {
  SendFeedbackResponse,
  sendFeedbackResponseResponse,
} from '../../../types/SendFeedbackResponse';
import { InvalidRequestResponse } from '../../../types/InvalidRequestResponse';
import { ErrorResponse } from '../../../types/ErrorResponse';

export declare namespace FeedbackClient {
  export type Options = Partial<BaseClientOptions>;
  export interface RequestOptions extends BaseRequestOptions {}
}

/**
 * Client for Feedback operations.
 * Provides methods to interact with Feedback-related API endpoints.
 * All methods return promises and handle request/response serialization automatically.
 */
export class FeedbackClient extends BaseService {
  protected sendConfig?: Partial<BaseClientOptions>;

  /**
   * Sets method-level configuration for send.
   * @param config - Partial configuration to override service-level defaults
   * @returns This service instance for method chaining
   */
  protected setSendConfig(config: Partial<BaseClientOptions>): this {
    this.sendConfig = config;
    return this;
  }

  /**
   * Report a bug, request a feature or flag a documentation problem. Requires a Kaionis API key. Each organization may submit 20 times per UTC day.
   * @param {MemoryClient1.SendFeedbackRequest} request
   * @param {FeedbackClient.RequestOptions} [requestOptions] - Request-specific configuration.
   * @returns {HttpResponsePromise<MemoryClient1.SendFeedbackResponse>} - Feedback received
   *
   * @throws {@link MemoryClient1.BadRequestError}
   * @throws {@link MemoryClient1.UnauthorizedError}
   * @throws {@link MemoryClient1.ForbiddenError}
   * @throws {@link MemoryClient1.UnsupportedMediaTypeError}
   * @throws {@link MemoryClient1.TooManyRequestsError}
   * @throws {@link MemoryClient1.ServiceUnavailableError}
   * @throws {@link errors.MemoryClientError}
   * @throws {@link errors.MemoryClientTimeoutError}
   *
   * @example
   *     await client.feedback.send({
   *         type: "bug",
   *         title: "Search returns no results for documents still in indexing",
   *         description: "Documents added less than a minute ago are missing from search results even though the document status is done."
   *     })
   */
  send(
    request: MemoryClient1.SendFeedbackRequest,
    requestOptions?: FeedbackClient.RequestOptions,
  ): HttpResponsePromise<MemoryClient1.SendFeedbackResponse> {
    return HttpResponsePromise.fromPromise(this.__send(request, requestOptions));
  }
  private async __send(
    request: MemoryClient1.SendFeedbackRequest,
    requestOptions?: FeedbackClient.RequestOptions,
  ): Promise<WithRawResponse<MemoryClient1.SendFeedbackResponse>> {
    const resolvedConfig = this.getResolvedConfig(this.sendConfig, requestOptions);
    const resolvedBaseUrl = await Supplier.get(
      resolvedConfig.baseUrl ?? resolvedConfig.environment,
    );
    const resolvedHeaders = await resolveHeaders(resolvedConfig.headers);
    const _request = new RequestBuilder()
      .setConfig({ ...resolvedConfig, headers: resolvedHeaders })
      .setBaseUrl(resolvedBaseUrl)
      .setMethod('POST')
      .setPath('/feedback')
      .setRequestSchema(sendFeedbackRequestRequest)
      .addAuthHeaders(
        await resolveAuthHeaders(
          resolvedConfig,
          async () =>
            requireCredential(
              (await Supplier.get(resolvedConfig?.token)) ?? process.env?.['KAIONIS_API_KEY'],
              "Please provide 'token' when initializing the client, or set the 'KAIONIS_API_KEY' environment variable",
            ),
          'Bearer',
        ),
      )
      .setRequestContentType(ContentType.Json)
      .addResponse({
        schema: sendFeedbackResponseResponse,
        contentType: ContentType.Json,
        status: 202,
      })
      .addHeaderParam({ key: 'Content-Type', value: 'application/json' })
      .addBody(request)
      .build();
    return this.client.callWithRawResponse<MemoryClient1.SendFeedbackResponse>(_request);
  }
}
