import * as core from '../../core';

export const FeedbackType = {
  Bug: 'bug',
  FeatureRequest: 'feature_request',
  Docs: 'docs',
  Other: 'other',
} as const;

export type FeedbackType = (typeof FeedbackType)[keyof typeof FeedbackType];

export const feedbackType = core.cast.identity<FeedbackType>();
