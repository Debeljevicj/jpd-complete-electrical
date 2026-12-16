/**
 * The pure half of the reviews refresh: turning what Google's Business Profile
 * Reviews API returns into the site's review shape, and merging it into what is already
 * on file. No network and no disk, so test/reviews-merge.test.mjs can drive it.
 */

/** Tailwind avatar colours, cycled so a new reviewer never lands colourless. */
export const AVATAR_COLOURS = [
    'bg-blue-600', 'bg-green-600', 'bg-purple-600', 'bg-orange-600', 'bg-teal-600',
    'bg-indigo-600', 'bg-pink-600', 'bg-red-600', 'bg-rose-600', 'bg-violet-600',
    'bg-amber-600', 'bg-cyan-600', 'bg-sky-600', 'bg-emerald-600', 'bg-fuchsia-600',
    'bg-lime-600', 'bg-yellow-600', 'bg-slate-600', 'bg-zinc-600',
];

/** The rating as a whole number from 1 to 5. Null when it is missing or odd. */
export function cleanRating(starRating) {
    return Number.isInteger(starRating) && starRating >= 1 && starRating <= 5 ? starRating : null;
}

/**
 * "Daniel Dawson" -> "Daniel D". The site shows a first name and one initial,
 * which is how every review already on file is written.
 */
export function shortName(displayName) {
    const parts = (displayName || '').trim().split(/\s+/).filter(Boolean);
    // Google names an anonymous reviewer "A Google user".
    if (parts.length === 0 || /^a google user$/i.test(parts.join(' '))) return 'Google user';
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}`;
}

/**
 * Google appends its own translation to a review written in another language,
 * as "(Translated by Google) ... (Original) ...". Keep the English half.
 */
export function cleanComment(comment) {
    const text = (comment || '').trim();
    const m = text.match(/^\(Translated by Google\)\s*([\s\S]*?)\s*\(Original\)/);
    return (m ? m[1] : text).trim();
}

/** One review from locations/{l}/reviews, in the site's terms. */
export function fromBusinessProfile(r) {
    return {
        googleReviewId: r.reviewId || null,
        author: shortName(r.reviewer?.displayName),
        rating: cleanRating(r.starRating),
        publishedAt: r.createTime || null,
        content: cleanComment(r.comment),
    };
}

/** First words of the review body, which is what actually identifies it. */
export function textKey(content) {
    return (content || '')
        .toLowerCase()
        .replace(/[^a-z0-9 ]+/g, '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 12)
        .join(' ');
}

export function isSameReview(existing, incoming) {
    if (existing.googleReviewId && existing.googleReviewId === incoming.googleReviewId) return true;
    // Two different ids are normally two reviews. Google calls the id encrypted
    // and does not promise it stays put, so the same person saying the same
    // thing still counts as one: a changed id must not re-import everything.
    if (existing.googleReviewId && incoming.googleReviewId && existing.author !== incoming.author) return false;
    // Reviews imported by hand have no API id, so fall back to the text. The
    // body is compared on its opening words because the site's copies were
    // sometimes trimmed with an ellipsis when they were pasted in.
    const a = textKey(existing.content);
    const b = textKey(incoming.content);
    return Boolean(a && b && (a.startsWith(b) || b.startsWith(a)));
}

/**
 * Merges incoming reviews into the ones on file. Only ever adds:
 *
 *   - a review already on file is left as written, apart from taking Google's
 *     id and real timestamp the first time the API returns it;
 *   - a star rating with no words is skipped, there is nothing to show;
 *   - anything under `minRating` is skipped. The site shows a hand-picked set
 *     and a low review should be a decision, not something a Monday cron
 *     publishes by itself. Skipped ones are reported so they are not missed.
 *
 * @returns {{ reviews: object[], added: number, upgraded: number, log: string[] }}
 */
export function mergeReviews(onFile, incoming, { minRating = 4 } = {}) {
    const reviews = onFile.map((r) => ({ ...r }));
    const log = [];
    let added = 0;
    let upgraded = 0;
    let nextId = Math.max(0, ...reviews.map((r) => r.id)) + 1;

    for (const candidate of incoming) {
        if (!candidate.content) continue;

        const match = reviews.find((e) => e.source !== 'Facebook' && isSameReview(e, candidate));

        if (match) {
            if (match.precision !== 'exact' && candidate.publishedAt) {
                match.publishedAt = candidate.publishedAt;
                match.precision = 'exact';
                match.googleReviewId = candidate.googleReviewId;
                upgraded++;
                log.push(`upgraded date: ${match.author} -> ${candidate.publishedAt}`);
            }
            continue;
        }

        if (candidate.rating === null || candidate.rating < minRating) {
            log.push(`NOT added, ${candidate.rating ?? 'no'} stars: ${candidate.author}. Add it by hand if you want it shown.`);
            continue;
        }

        reviews.push({
            id: nextId,
            author: candidate.author,
            source: 'Google',
            rating: candidate.rating,
            publishedAt: candidate.publishedAt,
            precision: candidate.publishedAt ? 'exact' : 'unknown',
            content: candidate.content,
            avatarColor: AVATAR_COLOURS[nextId % AVATAR_COLOURS.length],
            googleReviewId: candidate.googleReviewId,
        });
        nextId++;
        added++;
        log.push(`new review: ${candidate.author} (${candidate.rating} stars, ${(candidate.publishedAt || 'no date').slice(0, 10)}): ${candidate.content.replace(/\s+/g, ' ').slice(0, 160)}`);
    }

    reviews.sort((a, b) => {
        if (!a.publishedAt && !b.publishedAt) return a.id - b.id;
        if (!a.publishedAt) return 1;
        if (!b.publishedAt) return -1;
        return b.publishedAt.localeCompare(a.publishedAt) || a.id - b.id;
    });

    return { reviews, added, upgraded, log };
}
