import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestAddresses, splitNumber } from '../lib/address-suggest.mjs';

// Invented streets; the suburbs are in "nearest first" order like the real file.
const list = {
    suburbs: [['Near Vale', '5001'], ['St Example', '5002'], ['Far Hills', '5003']],
    streets: [['Sample Road', 2, 0], ['Sample Grove Court', 1], ["O'Test Street", 0], ['Other Avenue', 0]],
};

test('keeps the number and puts the nearest suburb first', () => {
    assert.deepEqual(suggestAddresses(list, '12 sample r'), ['12 Sample Road, Near Vale SA 5001', '12 Sample Road, Far Hills SA 5003']);
});

test('short street types, units and the suburb all narrow it down', () => {
    assert.deepEqual(suggestAddresses(list, '3/12a Sample Rd Far'), ['3/12a Sample Road, Far Hills SA 5003']);
    assert.deepEqual(suggestAddresses(list, 'unit 4 sample gr ct st ex'), ['unit 4 Sample Grove Court, St Example SA 5002']);
    assert.deepEqual(suggestAddresses(list, '7 otest st'), ["7 O'Test Street, Near Vale SA 5001"]);
});

test('a suggestion that was picked still matches itself', () => {
    const [picked] = suggestAddresses(list, '1 other');
    assert.deepEqual(suggestAddresses(list, picked), [picked]);
});

test('stays quiet until there is something to go on', () => {
    for (const t of ['', '12', '12 ', '12 sa', 'zzz street']) assert.deepEqual(suggestAddresses(list, t), []);
    assert.equal(splitNumber('12').number, '');
});
