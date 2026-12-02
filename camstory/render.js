import {
  APP_REVIEWS,
  appReviewCount,
  appReviewRating,
  headlines,
} from './data/headlines.js';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderQuote(text, { rating, name, platform, date } = {}) {
  const figure = element('figure', 'quote');
  figure.append(element('blockquote', 'quote-text', text));

  if (name || platform || date) {
    const caption = element('figcaption', 'quote-attribution');

    if (rating !== undefined) {
      const stars = element('span', 'review-stars', '★★★★★');
      stars.setAttribute('aria-label', `${rating} out of 5 stars`);
      caption.append(stars);
    }

    const attribution = [name, platform, date].filter(Boolean).join(' · ');
    caption.append(element('span', 'quote-source', attribution));
    figure.append(caption);
  }

  return figure;
}

function renderHero() {
  const container = document.getElementById('hero-stats');
  const stats = headlines.map((headline) => {
    const stat = element('div', 'hero-stat');
    stat.append(
      element('span', 'hero-stat-value', headline.value),
      element('span', 'hero-stat-label', headline.label),
    );
    return stat;
  });
  container.replaceChildren(...stats);
}

function renderAccuracy() {
  const accuracy = headlines.find((headline) => headline.id === 'accuracy');
  const details = document.getElementById('accuracy-details');
  details.replaceChildren(
    element('span', 'accuracy-value', `${(Number(accuracy.value) * 100).toFixed(1)}%`),
    element('p', 'accuracy-description', accuracy.detail),
  );

  const quote = document.getElementById('accuracy-quote');
  quote.replaceChildren(renderQuote(
    'CamStory pairs fast, accurate identification with the design history and cultural context that make every camera worth knowing.',
  ));
}

function renderReview(review, platform) {
  const card = element('article', 'review-card');
  card.append(renderQuote(review.text, {
    rating: review.rating,
    name: review.name,
    platform,
    date: review.date,
  }));
  return card;
}

function renderReviews() {
  const summary = document.getElementById('review-summary');
  summary.textContent = `${appReviewRating.toFixed(1)} average across ${appReviewCount} App Store and Google Play reviews.`;

  const reviews = Object.values(APP_REVIEWS).flatMap((app) =>
    app.reviews.map((review) => renderReview(review, app.platform)),
  );
  document.getElementById('review-grid').replaceChildren(...reviews);
}

export function renderPage() {
  renderHero();
  renderAccuracy();
  renderReviews();
}

if (typeof document !== 'undefined') {
  renderPage();
}
