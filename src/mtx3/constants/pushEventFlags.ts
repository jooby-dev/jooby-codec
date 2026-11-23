/**
 * Raw flag bits in a voltage push-event record.
 *
 * Bits 0-2 independently select phases A, B, and C.
 * Bits 6-7 are reserved, ignored on decode, and always encoded as zero.
 *
 * @packageDocumentation
 */

/** Phase A selected. Bit 0 of `F_PHASE`. */
export const PHASE_A = 0x01;

/** Phase B selected. Bit 1 of `F_PHASE`. */
export const PHASE_B = 0x02;

/** Phase C selected. Bit 2 of `F_PHASE`. */
export const PHASE_C = 0x04;

/** RTC synchronized when the event occurred (`F_TIME_OK`). Bit 3. */
export const TIME_OK = 0x08;

/** Voltage measurements marked valid (`F_U_VALID`). Bit 4. */
export const U_VALID = 0x10;

/** Bits 0-2. Phase combinations are bitwise ORs; all phases = 0x07. */
export const PHASE_MASK = 0x07;

/** Right shift that isolates `PHASE_MASK`. */
export const PHASE_SHIFT = 0;

/** Initial post-start state, not a transition (`F_INITIAL`). Bit 5. */
export const INITIAL = 0x20;

/** Bits 6-7, ignored on decode and always encoded as zero. */
export const RESERVED_MASK = 0xc0;
