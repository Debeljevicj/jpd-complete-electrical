import test from 'node:test';
import assert from 'node:assert/strict';
import { yearsExperience } from '../lib/experience.ts';

test('years of experience goes up on 15 April', () => {
    assert.equal(yearsExperience(new Date(2026, 11, 16)), 7);
    assert.equal(yearsExperience(new Date(2027, 3, 14)), 7);
    assert.equal(yearsExperience(new Date(2027, 3, 15)), 8);
    assert.equal(yearsExperience(new Date(2028, 0, 1)), 8);
    assert.equal(yearsExperience(new Date(2028, 4, 1)), 9);
});
