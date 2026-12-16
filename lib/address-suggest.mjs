/**
 * Street suggestions for the enquiry form, from public/data/streets.json
 * (scripts/build-street-list.mjs). Pure, so the tests can run it on a few
 * made-up streets.
 *
 * @typedef {{ suburbs: [string, string][], streets: [string, ...number[]][] }} StreetList
 */

const SHORT = {
    ave: 'avenue', av: 'avenue', blvd: 'boulevard', bvd: 'boulevard', cct: 'circuit', cir: 'circuit', cl: 'close',
    cr: 'crescent', cres: 'crescent', crt: 'court', ct: 'court', dr: 'drive', dve: 'drive', gr: 'grove', hwy: 'highway',
    la: 'lane', ln: 'lane', pde: 'parade', pl: 'place', rd: 'road', sq: 'square', st: 'street', tce: 'terrace', wy: 'way',
};

// "12", "12a", "3/12", "Unit 3, 12", "Lot 4" and the space after it.
const NUMBER = /^\s*((?:(?:unit|u|flat|shop|lot)\s*)?\d+[a-z]?(?:\s*[/,-]\s*\d+[a-z]?)*)\s+(?=\S)/i;

const words = (s) => s.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);

/** The house number someone has typed so far, and the street part after it. */
export function splitNumber(text) {
    const m = NUMBER.exec(text);
    return m ? { number: m[1].replace(/\s+/g, ' '), rest: text.slice(m[0].length) } : { number: '', rest: text.trim() };
}

/** Each typed word has to start a later word of the address, in order; the first has to start the street. */
function matches(typed, address) {
    if (!address[0].startsWith(typed[0])) return false;
    let at = 1;
    for (const t of typed.slice(1)) {
        while (at < address.length && !address[at].startsWith(t) && address[at] !== SHORT[t]) at++;
        if (at++ >= address.length) return false;
    }
    return true;
}

/**
 * Up to `limit` addresses for what's been typed, nearest suburb first.
 * @param {StreetList} list
 * @param {string} text
 * @returns {string[]}
 */
export function suggestAddresses(list, text, limit = 5) {
    const { number, rest } = splitNumber(text);
    const typed = words(rest);
    if (!typed.length || typed.join('').length < 3) return [];

    const found = [];
    for (const [street, ...at] of list.streets) {
        const name = words(street);
        if (!name[0]?.startsWith(typed[0])) continue;
        for (const i of at) {
            const [suburb, postcode] = list.suburbs[i];
            if (matches(typed, [...name, ...words(suburb), 'sa', postcode])) {
                found.push({ far: i, text: `${number ? `${number} ` : ''}${street}, ${suburb} SA ${postcode}`.trim() });
            }
        }
    }
    return found.sort((a, b) => a.far - b.far).slice(0, limit).map((f) => f.text);
}
