import {describe, expect, test} from '@jest/globals';

import assertInteger from '../../src/utils/assertInteger.js';


describe('assertInteger', () => {
    test.each([
        [0, 0, 8],
        [8, 0, 8],
        [65535, 0, 65535]
    ])('returns %i when it is inside the range', (value, min, max) => {
        expect(assertInteger(value, min, max, 'sample')).toBe(value);
    });

    test.each([
        [undefined],
        [null],
        ['1'],
        [1.5],
        [NaN],
        [Infinity],
        [-1],
        [9]
    ])('rejects %p outside 0..8', value => {
        expect(() => assertInteger(value, 0, 8, 'sample count')).toThrow(
            `Invalid sample count: expected integer 0..8, got ${String(value)}.`
        );
    });
});
