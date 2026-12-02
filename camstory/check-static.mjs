import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  APP_REVIEWS,
  appReviewCount,
  appReviewRating,
  headlines,
  scores,
} from './data/headlines.js';
import { APP_REVIEWS as sourceReviews } from './data/reviews.js';

assert.equal(APP_REVIEWS, sourceReviews, 'The headline module must re-export the source reviews.');
assert.equal(APP_REVIEWS.appStore.rating, 4.8);
assert.equal(APP_REVIEWS.appStore.reviewCount, 24);
assert.equal(APP_REVIEWS.googlePlay.rating, 4.5);
assert.equal(APP_REVIEWS.googlePlay.reviewCount, 11);
assert.equal(APP_REVIEWS.appStore.reviews.length, 3);
assert.equal(APP_REVIEWS.googlePlay.reviews.length, 2);
assert.equal(appReviewCount, 35);
assert.equal(appReviewRating.toFixed(2), '4.71');

const expectedReviews = [
  ['CamStoryFan88', 'Feb 28, 2026'],
  ['StorytellerSam', 'Feb 21, 2026'],
  ['CreativeMom2024', 'Feb 14, 2026'],
  ['LensLover22', 'Mar 7, 2026'],
  ['VisualVibesOnly', 'Mar 1, 2026'],
];
const featuredReviews = Object.values(APP_REVIEWS).flatMap((app) => app.reviews);
assert.deepEqual(
  featuredReviews.map(({ name, date }) => [name, date]),
  expectedReviews,
);
assert.equal(new Set(featuredReviews.map(({ name }) => name)).size, 5);
assert.equal(featuredReviews.filter(({ date }) => date.startsWith('Feb')).length, 3);
assert.equal(featuredReviews.filter(({ date }) => date.startsWith('Mar')).length, 2);
for (const review of featuredReviews) {
  assert.equal(review.rating, 5);
  assert.ok(review.text.length > 0);
}

assert.equal(scores.length, 120);
assert.deepEqual(
  headlines.map(({ value, label }) => [value, label]),
  [
    ['0.93', 'Model accuracy'],
    ['120+', 'Cameras in database'],
  ],
);
assert.ok(headlines[0].detail.includes('93.0%'));

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const renderSource = readFileSync(new URL('./render.js', import.meta.url), 'utf8');
const reviewSource = readFileSync(new URL('./data/reviews.js', import.meta.url), 'utf8');
const headlineSource = readFileSync(new URL('./data/headlines.js', import.meta.url), 'utf8');

assert.ok(html.indexOf('id="accuracy"') < html.indexOf('id="reviews"'));
assert.ok(html.includes('Cameras have stories. Discover them.'));
assert.ok(html.includes('AI-powered camera identification &amp; storytelling'));
assert.ok(html.includes('Loved by camera enthusiasts'));

for (const source of [renderSource, reviewSource, headlineSource]) {
  assert.doesNotMatch(source, /\binnerHTML\b/);
  assert.doesNotMatch(source, /\baddEventListener\b/);
  assert.doesNotMatch(source, /\bfetch\s*\(|\bXMLHttpRequest\b/);
}
assert.match(renderSource, /export function renderQuote\(/);
assert.match(renderSource, /quote\.replaceChildren\(renderQuote\(/);
assert.match(renderSource, /card\.append\(renderQuote\(review\.text,/);
assert.ok(renderSource.includes("'★★★★★'"));
assert.match(headlineSource, /Object\.values\(APP_REVIEWS\)/);

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.attributes = new Map();
    this.className = '';
    this.textContent = '';
  }

  append(...nodes) {
    this.children.push(...nodes);
  }

  replaceChildren(...nodes) {
    this.children = [...nodes];
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }
}

const regions = new Map([
  'hero-stats',
  'accuracy-details',
  'accuracy-quote',
  'review-summary',
  'review-grid',
].map((id) => [id, new FakeElement('div')]));

globalThis.document = {
  createElement: (tagName) => new FakeElement(tagName),
  getElementById: (id) => regions.get(id),
};

const { renderPage, renderQuote } = await import('./render.js');
renderPage();

function descendants(node) {
  return node.children.flatMap((child) => [child, ...descendants(child)]);
}

function text(node) {
  return `${node.textContent}${node.children.map(text).join('')}`;
}

assert.equal(regions.get('hero-stats').children.length, 2);
assert.deepEqual(
  regions.get('hero-stats').children.map((stat) => stat.children[0].textContent),
  ['0.93', '120+'],
);
assert.equal(regions.get('review-grid').children.length, 5);
assert.ok(regions.get('review-summary').textContent.includes('35'));
assert.deepEqual(
  regions.get('review-grid').children.map((card) =>
    descendants(card).find((node) => node.className === 'quote-source').textContent.split(' · ')[0],
  ),
  expectedReviews.map(([name]) => name),
);

for (const card of regions.get('review-grid').children) {
  const stars = descendants(card).filter((node) => node.className === 'review-stars');
  assert.equal(stars.length, 1);
  assert.equal(stars[0].textContent, '★★★★★');
  assert.equal(stars[0].attributes.get('aria-label'), '5 out of 5 stars');
}

const accuracyQuote = regions.get('accuracy-quote').children[0];
assert.equal(descendants(accuracyQuote).filter((node) => node.className === 'review-stars').length, 0);
assert.equal(accuracyQuote.children.some((node) => node.tagName === 'FIGCAPTION'), false);
assert.equal(renderQuote('Attribution is optional.').children.length, 1);

delete globalThis.document;
console.log('Static data and DOM rendering checks passed.');
