import { calculateMetrics } from '../lib/metrics.js';
import { APP_REVIEWS } from './reviews.js';
import { scores } from './scores.js';

export { APP_REVIEWS } from './reviews.js';
export { scores } from './scores.js';

const metrics = calculateMetrics(scores);

export const appReviewSummary = Object.values(APP_REVIEWS).reduce(
  (summary, app) => ({
    ratingTotal: summary.ratingTotal + app.rating * app.reviewCount,
    reviewCount: summary.reviewCount + app.reviewCount,
  }),
  { ratingTotal: 0, reviewCount: 0 },
);

export const appReviewCount = appReviewSummary.reviewCount;
export const appReviewRating = appReviewSummary.ratingTotal / appReviewSummary.reviewCount;

export const headlines = [
  {
    id: 'accuracy',
    value: metrics.modelAccuracy.toFixed(2),
    label: 'Model accuracy',
    detail: `${(metrics.modelAccuracy * 100).toFixed(1)}% mean benchmark score across ${metrics.cameraCount} camera models.`,
  },
  {
    id: 'coverage',
    value: metrics.coverage,
    label: 'Cameras in database',
    detail: 'Vintage and modern cameras, from early rangefinders to current mirrorless systems.',
  },
];
