# Google reviews: how they update

Reviews live in `data/reviews.json`. A GitHub Action pulls new ones from Google
every Monday morning, commits them, and Cloudflare rebuilds the site from that
commit. The site stays fully static, so nothing changes for SEO.

## Status, 14 Dec 2026: built, waiting on Google

The script now reads the **Business Profile API** as the profile's owner. The
workflow is **disabled** until the three steps under Setup are done; it failed
every Monday from August to December and was switched off on 14 Dec to stop
the failure emails.

Why not the Places API, which was the first build: JPD is a service-area
profile with its address hidden, and Places does not return those. Place ID
`ChIJLbCKprmlBYURbYsIZU23upI` (the CID in the Maps URL,
`0x8505a5b9a68ab02d:0x92bab74d65088b6d`) gave `ZERO_RESULTS` on text, nearby
and autocomplete search and `NOT_FOUND` on Place Details on 23 Sep 2026, while
a control listing worked on the same key. If the address is ever made visible,
retest before assuming that still holds.

## The parts

| File | What it does |
|---|---|
| `data/reviews.json` | The reviews. Machine-writable, hand-editable. |
| `lib/reviews.ts` | Types, newest-first sort, and the "October 2026" formatter. |
| `components/ReviewDate.tsx` | Renders a review's month and year. |
| `scripts/refresh-reviews.mjs` | Signs in, fetches every review from Google. |
| `scripts/reviews-merge.mjs` | The rules: what counts as the same review, what gets added. |
| `.github/workflows/refresh-reviews.yml` | Runs it weekly. |
| `test/reviews.test.mjs` | Pins the date formatting and the duplicate matching. |
| `test/reviews-merge.test.mjs` | Pins the merge rules against sample API reviews. |

## Why not just read the public reviews page

Scraping `share.google` / Google Maps was the obvious idea and it is the wrong
one:

- It breaches Google's terms of service.
- The page is JavaScript-rendered, so a plain fetch gets an empty shell. It
  needs a headless browser.
- Google serves CAPTCHAs to datacentre IPs, which is exactly what a GitHub
  Actions runner is.
- Worst of all it would fail *silently* — work for a fortnight, then a markup
  change stops it and nobody notices the reviews have frozen.

The Business Profile API is the supported route, returns real timestamps and
every review, and is free.

## Setup (one-off)

Uses the Google Cloud project the staff portal already signs in with (project
number `862649798202`, the digits at the front of its OAuth client id).

**1. Ask Google for API access.** Business Profile API access is by
application. Until it is approved the project's quota is 0 and every call is
refused. Fill in the "Application for Basic API Access" form at
<https://support.google.com/business/contact/api_default>, signed in as the
Google account that owns the Business Profile, quoting the project number
above. Google emails the outcome; allow a couple of weeks.

**2. Enable the APIs.** In [Google Cloud Console](https://console.cloud.google.com/apis/library)
on that project, enable:

- **My Business Account Management API**
- **My Business Business Information API**
- **Business Profile Reviews API** (`businessprofilereviews.googleapis.com`,
  v1alpha; it replaces the old v4 reviews call)

The project belongs to the business Google account, and the console needs
2-Step Verification on that account.

**3. Sign in once.** From the business repo, not this one, because that is
where the OAuth client's id and secret are kept:

```powershell
cd "C:\Users\Justin\Documents\Claude\Loacl Session 1\thermal-report"
node --env-file=.env scripts/google-reviews-auth.js
```

A browser tab opens. Sign in as the business account (the OAuth app is
Internal, so a personal Gmail is refused; that account manages the listing) and
allow it. The script puts `GBP_REFRESH_TOKEN`, `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET` into this repo's GitHub secrets, pins the listing as the
`GBP_LOCATION` variable, and says plainly if Google is still refusing calls.
Nothing is printed or written to disk. It can be run before step 1 is approved;
run it again afterwards if it could not pin the listing.

**4. Test, then switch on.** Actions → *Refresh Google reviews* → Run workflow
with **dry run** ticked (a disabled workflow has to be enabled first:
`gh workflow enable refresh-reviews.yml`). It reports what it would add without
committing. If that reads right, run it unticked. From then on it runs itself
every Monday.

**If it starts failing later** the log line says why. `invalid_grant` means the
sign-in was revoked or lapsed: repeat step 3.

## How it behaves

**It only ever adds.** A review already on the site is left as written,
including the ones trimmed with an ellipsis; nothing is deleted or reworded.
New reviews are added with the reviewer as first name and one initial.

**It does not publish low reviews.** Anything under four stars is listed in the
run log as "NOT added" and left for a person to decide. A star rating with no
words is skipped, there is nothing to show.

**Dates are stored as real dates and shown as a month.** The old data hardcoded
strings like `"1 hour ago"`, which froze on the day they were pasted — one review
was still claiming "1 hour ago" two months later. Each review now carries an ISO
date and the site shows only its month and year ("October 2026"), decided on
7 Oct 2026. A month can't go stale between deploys, and it's all the accuracy a
back-derived date can honestly claim.

**Date accuracy is flagged per review** in the `precision` field:

- `exact` — a real timestamp from Google.
- `derived` — back-calculated from the old relative string offset against the
  git commit that added it. Good to within a few days. These upgrade themselves
  to `exact` if that review ever comes back from the API.
- `unknown` — no date. The Facebook recommendation has none, and shows
  "Recommended" instead of a date rather than an invented one.

**Nothing rebuilds if nothing changed.** A quiet week means no commit and no
deploy, and the month label doesn't need one.

## Adding a review by hand

Edit `data/reviews.json`. Use a unique `id`, an ISO date, and set
`"precision": "exact"` if you know the real date. Then `npm test`.

## A note on structured data

There is deliberately **no** `AggregateRating` or `Review` schema markup on the
site. Google's structured data policy does not allow marking up reviews you
collected from Google itself in order to chase star ratings in search results.
Displaying them on the page is fine. Putting them in schema is not. Do not add
it without checking the current policy.
