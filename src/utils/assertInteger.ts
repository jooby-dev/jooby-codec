/**
 * Reject a value that is not an integer inside `min..max`.
 *
 * BinaryBuffer masks out-of-range integers, so callers check values before writing.
 *
 * @param value - candidate number
 * @param min - inclusive lower bound
 * @param max - inclusive upper bound
 * @param label - text used in the error, after `Invalid`
 * @returns the same number when it is in range
 */
const assertInteger = ( value: unknown, min: number, max: number, label: string ): number => {
    if ( typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max ) {
        throw new Error(`Invalid ${label}: expected integer ${min}..${max}, got ${String(value)}.`);
    }

    return value;
};


export default assertInteger;
