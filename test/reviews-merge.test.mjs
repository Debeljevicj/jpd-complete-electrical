import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    cleanRating, shortName, cleanComment, fromBusinessProfile, mergeReviews,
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
    starRating: 5,
    comment: 'Justin was on time and sorted the switchboard the same day, could not be happier with the whole job from start to finish.',
    createTime: '2026-08-03T04:11:09.123Z',
    ...over,
});

test('only a whole rating from 1 to 5 counts', () => {
    assert.equal(cleanRating(5), 5);
    assert.equal(cleanRating(1), 1);
    assert.equal(cleanRating(0), null);
    assert.equal(cleanRating('FIVE'), null);
    assert.equal(cleanRating(undefined), null);
});

test('a reviewer is shown as first name and one initial, like the rest of the site', () => {
    assert.equal(shortName('Daniel Dawson'), 'Daniel D');
    assert.equal(shortName('  mary anne  o\'brien '), 'Mary O');
    assert.equal(shortName('Brad'), 'Brad');
    assert.equal(shortName(''), 'Google user');
});

test("Google's appended translation is dropped, the English half kept", () => {
    assert.equal(cleanComment('(Translated by Google) Very good work.\n\n(Original)\nSehr gute Arbeit.'), 'Very good work.');
    assert.equal(cleanComment('  Plain review. '), 'Plain review.');
    assert.equal(cleanComment(undefined), '');
});

test('an anonymous reviewer reads as a Google user, not "A U"', () => {
    const r = fromBusinessProfile(apiReview({ reviewer: { displayName: 'A Google user' } }));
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
        reviewId: 'low', reviewer: { displayName: 'Sam Low' }, starRating: 2, comment: 'Turned up late.',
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

test("a review whose Google id changes is not imported a second time", () => {
    const first = mergeReviews(onFile(), [fromBusinessProfile(apiReview())]);
    const again = mergeReviews(first.reviews, [fromBusinessProfile(apiReview({ reviewId: 'different-id' }))]);
    assert.equal(again.added, 0);
});

test('two people with the same short review both count', () => {
    const short = (id, displayName) => fromBusinessProfile(apiReview({ reviewId: id, reviewer: { displayName }, comment: 'Great service.' }));
    const { added } = mergeReviews(onFile(), [short('a', 'Kim Lee'), short('b', 'Lou Reed')]);
    assert.equal(added, 2);
});

// The four the first dry run would have imported twice, 16 Dec 2026.
for (const [why, author, site, google] of [
    ['a line break after the first sentence', 'Brad',
        'Exceptional Service Across All Our Sites! Justin at JDP Electrical has been an invaluable asset to our aged care sites.',
        '\u2B50\u2B50\u2B50\u2B50\u2B50 Exceptional Service Across All Our Sites!\nJustin at JDP Electrical has been an invaluable asset to our aged care sites.'],
    ['"Great price." on the front', 'Amy H',
        'Great price. Fantastic service from start to finish. Communication is always excellent, Justin completed the work to a very high standard.',
        'Fantastic service from start to finish. Communication is always excellent, Justin completed the work to a very high standard.'],
    ['a typo fixed', 'Taylor E',
        'Justin has become our go to Electrician and has done various jobs for us. Big and small.',
        'Justin has become our go to Electrican and has done various jobs for us. Big and small.'],
    ['a sentence trimmed from the middle', 'David',
        'Reliable, honest and great work ethic. Justin did a heap of electrical work for me last year... everything was done to a very high standard.',
        'Reliable, honest and great work ethic. Justin did a heap of electrical work for me last year. He installed a bunch of down-lights and a couple of ceiling fans. Everything was done to a very high standard.'],
]) {
    test(`a review on the site with ${why} is not imported again`, () => {
        const file = [{ id: 1, author, source: 'Google', rating: 5, publishedAt: '2026-05-20', precision: 'derived', content: site, googleReviewId: null }];
        const { added, upgraded } = mergeReviews(file, [fromBusinessProfile(apiReview({ reviewer: { displayName: author }, comment: google }))]);
        assert.equal(added, 0);
        assert.equal(upgraded, 1);
    });
}

test('two reviews by people with the same short name stay two reviews', () => {
    const file = [{ id: 1, author: 'Jake', source: 'Google', rating: 5, publishedAt: '2026-10-01', precision: 'derived',
        content: 'Justin has to be the most professional and friendly trades man I have ever had the pleasure of dealing with.', googleReviewId: null }];
    const { added } = mergeReviews(file, [fromBusinessProfile(apiReview({ reviewer: { displayName: 'Jake' }, comment: 'Great bloke to deal with. Justin is prompt and on time. Service is impeccable' }))]);
    assert.equal(added, 1);
});
