import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    starsToNumber, shortName, cleanComment, fromBusinessProfile, mergeReviews,
} from '../scripts/reviews-merge.mjs';

const onFile = () => [
    {
        id: 7, author: 'Daniel D', source: 'Google', rating: 5,
        publishedAt: '2026-08-01', precision: 'derived',
        content: 'Justin was on time and sorted the switchboard the same day, could not be happier with...',
        avatarColor: 'bg-blue-600', googleReviewId: null,
    },
    {
        id: 3, author: 'Pat', source: 'Facebook', rating: 5,
        publishedAt: null, precision: 'unknown',
        content: 'Great work on the lights.', avatarColor: 'bg-red-600', googleReviewId: null,
    },
];

const apiReview = (over = {}) => ({
    reviewId: 'abc123',
    reviewer: { displayName: 'Daniel Dawson' },
    starRating: 'FIVE',
    comment: 'Justin was on time and sorted the switchboard the same day, could not be happier with the whole job from start to finish.',
    createTime: '2026-08-03T04:11:09.123Z',
    ...over,
});

test('the API rating word becomes a number', () => {
    assert.equal(starsToNumber('FIVE'), 5);
    assert.equal(starsToNumber('ONE'), 1);
    assert.equal(starsToNumber('STAR_RATING_UNSPECIFIED'), null);
    assert.equal(starsToNumber(undefined), null);
});

test('a reviewer is shown as first name and one initial, like the rest of the site', () => {
    assert.equal(shortName('Daniel Dawson'), 'Daniel D');
    assert.equal(shortName('  mary anne  o\'brien '), 'mary O');
    assert.equal(shortName('Brad'), 'Brad');
    assert.equal(shortName(''), 'Google user');
});

test("Google's appended translation is dropped, the English half kept", () => {
    assert.equal(cleanComment('(Translated by Google) Very good work.\n\n(Original)\nSehr gute Arbeit.'), 'Very good work.');
    assert.equal(cleanComment('  Plain review. '), 'Plain review.');
    assert.equal(cleanComment(undefined), '');
});

test('an anonymous reviewer is never named', () => {
    const r = fromBusinessProfile(apiReview({ reviewer: { displayName: 'Someone Real', isAnonymous: true } }));
    assert.equal(r.author, 'Google user');
});

test('a review already on file takes the real date and id, and nothing else changes', () => {
    const { reviews, added, upgraded } = mergeReviews(onFile(), [fromBusinessProfile(apiReview())]);
    assert.equal(added, 0);
    assert.equal(upgraded, 1);
    assert.equal(reviews.length, 2);
    const daniel = reviews.find((r) => r.id === 7);
    assert.equal(daniel.precision, 'exact');
    assert.equal(daniel.publishedAt, '2026-08-03T04:11:09.123Z');
    assert.equal(daniel.googleReviewId, 'abc123');
    assert.match(daniel.content, /happier with\.\.\.$/, 'the wording on the site is left as written');
    assert.equal(daniel.author, 'Daniel D');
});

test('running it twice adds nothing the second time', () => {
    const incoming = [fromBusinessProfile(apiReview()), fromBusinessProfile(apiReview({
        reviewId: 'new1', reviewer: { displayName: 'Kim Lee' }, comment: 'New ceiling fans fitted, tidy job.',
    }))];
    const first = mergeReviews(onFile(), incoming);
    assert.equal(first.added, 1);
    const second = mergeReviews(first.reviews, incoming);
    assert.equal(second.added, 0);
    assert.equal(second.upgraded, 0);
    assert.deepEqual(second.reviews, first.reviews);
});

test('a new review gets the next id and lands newest first', () => {
    const { reviews } = mergeReviews(onFile(), [fromBusinessProfile(apiReview({
        reviewId: 'new1', reviewer: { displayName: 'Kim Lee' },
        comment: 'New ceiling fans fitted, tidy job.', createTime: '2026-12-01T00:00:00Z',
    }))]);
    assert.equal(reviews[0].author, 'Kim L');
    assert.equal(reviews[0].id, 8);
    assert.equal(reviews[0].precision, 'exact');
    assert.equal(reviews.at(-1).source, 'Facebook', 'undated reviews stay last');
});

test('stars with no words are skipped', () => {
    const { added, reviews } = mergeReviews(onFile(), [fromBusinessProfile(apiReview({ reviewId: 'x', comment: undefined }))]);
    assert.equal(added, 0);
    assert.equal(reviews.length, 2);
});

test('a low review is reported, never published by the cron', () => {
    const { added, log } = mergeReviews(onFile(), [fromBusinessProfile(apiReview({
        reviewId: 'low', reviewer: { displayName: 'Sam Low' }, starRating: 'TWO', comment: 'Turned up late.',
    }))]);
    assert.equal(added, 0);
    assert.ok(log.some((l) => /NOT added, 2 stars: Sam L/.test(l)));
});

test('a Google review never matches the Facebook one', () => {
    const { added } = mergeReviews(onFile(), [fromBusinessProfile(apiReview({
        reviewId: 'fb', reviewer: { displayName: 'Pat Smith' }, comment: 'Great work on the lights.',
    }))]);
    assert.equal(added, 1);
});
