#!/usr/bin/env node
/**
 * Pulls new Google reviews into data/reviews.json.
 *
 * Runs weekly from .github/workflows/refresh-reviews.yml. Reads the Business
 * Profile Reviews API (v1alpha) as the profile's owner. The Places API was the first attempt and
 * cannot work here: JPD is a service-area listing with its address hidden, and
 * Places does not return those at all. See docs/REVIEWS-AUTOMATION.md.
 *
 * It only ever adds. Reviews already on file are left as written, apart from
 * swapping a back-derived date for Google's real timestamp. The rules are in
 * scripts/reviews-merge.mjs.
 *
 * Usage:
 *   node scripts/refresh-reviews.mjs [--dry-run]
 *
 * Needs GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GBP_REFRESH_TOKEN (a refresh
 * token with the business.manage scope, from the account that owns the
 * profile). GBP_LOCATION ("locations/456") pins the listing; left
 * unset, the script lists what the account can see and uses it if there is
 * exactly one.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { fromBusinessProfile, mergeReviews } from './reviews-merge.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = join(ROOT, 'data', 'reviews.json');

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GBP_REFRESH_TOKEN, GBP_LOCATION } = process.env;
const DRY_RUN = process.argv.includes('--dry-run');

function fail(message) {
    console.error(`refresh-reviews: ${message}`);
    process.exit(1);
}

for (const [name, value] of Object.entries({ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GBP_REFRESH_TOKEN })) {
    if (!value) fail(`${name} is not set. See docs/REVIEWS-AUTOMATION.md.`);
}

async function accessToken() {
    const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: GBP_REFRESH_TOKEN,
            client_id: GOOGLE_CLIENT_ID,
            client_secret: GOOGLE_CLIENT_SECRET,
        }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.access_token) {
        // invalid_grant is the one to expect: the sign-in was revoked or expired.
        fail(`Google refused the sign-in (${body.error || res.status}). Mint a new refresh token, see docs/REVIEWS-AUTOMATION.md.`);
    }
    return body.access_token;
}

async function get(url, token) {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) return res.json();

    const text = await res.text();
    if (res.status === 429 || /quota/i.test(text)) {
        fail(`Google is refusing the call on quota (${res.status}). A project that has not been approved for the Business Profile API has a quota of 0. See docs/REVIEWS-AUTOMATION.md.\n${text}`);
    }
    if (res.status === 403 && /disabled|not been used/i.test(text)) {
        fail(`An API is not enabled on the Cloud project. See docs/REVIEWS-AUTOMATION.md.\n${text}`);
    }
    fail(`${url} failed (${res.status}): ${text}`);
}

/** Finds the listing when GBP_LOCATION is not pinned. */
async function findLocation(token) {
    const { accounts = [] } = await get('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', token);
    const found = [];
    for (const account of accounts) {
        const { locations = [] } = await get(
            `https://mybusinessbusinessinformation.googleapis.com/v1/${account.name}/locations?readMask=name,title&pageSize=100`,
            token,
        );
        for (const location of locations) {
            found.push({ path: location.name, title: location.title });
        }
    }

    if (found.length === 0) fail('this Google account has no Business Profile locations. Was it the right account at sign-in?');

    console.log('Listings this account can see:');
    for (const f of found) console.log(`  ${f.path}  ${f.title}`);

    if (found.length > 1) fail('more than one listing. Set GBP_LOCATION to the right one from the list above.');

    console.log(`\nPin this as GBP_LOCATION: ${found[0].path}\n`);
    return found[0].path;
}

async function fetchAllReviews(location, token) {
    const all = [];
    let pageToken = '';
    let total = null;
    do {
        const page = await get(
            `https://businessprofilereviews.googleapis.com/v1alpha/${location}/reviews?pageSize=50${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`,
            token,
        );
        all.push(...(page.reviews || []));
        total = page.totalSize ?? total;
        pageToken = page.nextPageToken || '';
    } while (pageToken);
    return { reviews: all, total };
}

async function main() {
    const token = await accessToken();
    const location = GBP_LOCATION || (await findLocation(token));
    const fetched = await fetchAllReviews(location, token);

    const onFile = JSON.parse(readFileSync(DATA_FILE, 'utf8'));
    const incoming = fetched.reviews.map(fromBusinessProfile);

    console.log(`Google has ${fetched.total ?? '?'} reviews. Fetched ${incoming.length}; ${onFile.length} on file.`);
    // An empty answer is a wrong account or listing, never a quiet week.
    if (incoming.length === 0) fail('Google returned no reviews at all. Check GBP_LOCATION and the signed-in account.');

    const { reviews, added, upgraded, log } = mergeReviews(onFile, incoming);
    for (const line of log) console.log(`  ${line}`);
    console.log(`\n${added} added, ${upgraded} dates upgraded.`);

    if (DRY_RUN) {
        console.log('Dry run, not writing.');
        return;
    }
    if (added === 0 && upgraded === 0) {
        console.log('Nothing changed.');
        return;
    }

    writeFileSync(DATA_FILE, JSON.stringify(reviews, null, 2) + '\n');
    console.log(`Wrote ${DATA_FILE}`);
}

main().catch((err) => fail(err.stack || String(err)));
