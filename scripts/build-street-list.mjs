// Builds public/data/streets.json: every street in greater Adelaide with its
// suburb and postcode, for the address suggestions on the enquiry form.
//
// It's a file on our own site rather than an address service, so nothing a
// customer types leaves their browser until they press Send, and there's no key
// or monthly bill. It knows streets, not house numbers.
//
// Source: the "Roads" and "Suburbs" datasets, Government of South Australia,
// Creative Commons Attribution. The credit is on the privacy page; keep it.
// Run by hand when new estates need adding:
//
//   node scripts/build-street-list.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data', 'streets.json');
const LAYER = 'https://lsa1.geohub.sa.gov.au/server/rest/services/BaseMaps/StreetLabels_wmas/MapServer';
const ROADS = 3;
const SUBURBS = 4;
const AREA = '138.43,-35.36,138.98,-34.52'; // Sellicks Beach to Gawler, coast to the Hills
const HOME = [138.687, -34.799]; // Wynn Vale. Suburbs are listed nearest first, which is also how suggestions rank.

async function query(layer, params) {
    for (let attempt = 1; ; attempt++) {
        try {
            const res = await fetch(`${LAYER}/${layer}/query`, {
                method: 'POST',
                body: new URLSearchParams({ f: 'json', returnGeometry: 'false', ...params }),
                signal: AbortSignal.timeout(60000),
            });
            const json = await res.json();
            if (json.error) throw new Error(JSON.stringify(json.error));
            if (json.exceededTransferLimit) throw new Error('More rows than one page for ' + params.where);
            return json.features;
        } catch (e) {
            if (attempt === 3) throw e;
            await new Promise((r) => setTimeout(r, 2000 * attempt));
        }
    }
}

const titleCase = (s) =>
    s.toLowerCase().replace(/(^|[\s\-/(])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Mc|O')([a-z])/g, (_, a, b) => a + b.toUpperCase());

const found = await query(SUBURBS, {
    where: '1=1',
    geometry: AREA,
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    outSR: '4326',
    outFields: 'suburb,postcode,suburb_number',
    returnGeometry: 'true',
    maxAllowableOffset: '0.003',
});

const suburbs = found
    .map(({ attributes: a, geometry }) => {
        const pts = geometry.rings.flat();
        const mid = [0, 1].map((i) => pts.reduce((t, p) => t + p[i], 0) / pts.length);
        return { id: a.suburb_number, name: titleCase(a.suburb), postcode: String(a.postcode ?? ''), far: Math.hypot((mid[0] - HOME[0]) * 0.82, mid[1] - HOME[1]) };
    })
    .sort((a, b) => a.far - b.far);
console.log(suburbs.length, 'suburbs');

const streets = new Map();
for (const [i, s] of suburbs.entries()) {
    const rows = await query(ROADS, {
        where: `(SUBURBIDLEFT=${s.id} OR SUBURBIDRIGHT=${s.id}) AND NAME IS NOT NULL AND ROADTYPE IS NOT NULL`,
        outFields: 'NAME,ROADTYPE,TYPESUFFIX,NAME_LABEL',
        returnDistinctValues: 'true',
    });
    for (const { attributes: a } of rows) {
        // The map label is in mixed case; the name field is all caps.
        const label = a.NAME_LABEL ?? '';
        const name = (label.toUpperCase().startsWith(a.NAME) ? label.slice(0, a.NAME.length) : titleCase(a.NAME)).replace(/\bMc([a-z])/g, (_, b) => 'Mc' + b.toUpperCase());
        const full = [name, titleCase(a.ROADTYPE), a.TYPESUFFIX && titleCase(a.TYPESUFFIX)].filter(Boolean).join(' ');
        if (!streets.has(full)) streets.set(full, new Set());
        streets.get(full).add(i);
    }
    if (i % 50 === 0) console.log(i, s.name, rows.length);
    await new Promise((r) => setTimeout(r, 120));
}

mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(
    OUT,
    JSON.stringify({
        suburbs: suburbs.map((s) => [s.name, s.postcode]),
        streets: [...streets].sort(([a], [b]) => a.localeCompare(b)).map(([name, at]) => [name, ...at]),
    }),
);
console.log(streets.size, 'street names written');
