/**
 * Voltage push-event codes.
 *
 * Distinct from legacy MTX1 `events`: several codes reuse the same numbers with different meanings.
 *
 * @packageDocumentation
 */

/** All phases absent. */
export const POWER_ALL_OFF = 0x3c;

/** All phases present. */
export const POWER_ALL_ON = 0x3d;

/** Phase C voltage appeared. */
export const POWER_C_ON = 0x62;

/** Phase C voltage disappeared. */
export const POWER_C_OFF = 0x63;

/** Phase B voltage appeared. */
export const POWER_B_ON = 0x64;

/** Phase B voltage disappeared. */
export const POWER_B_OFF = 0x65;

/** Phase A voltage appeared. */
export const POWER_A_ON = 0x66;

/** Phase A voltage disappeared. */
export const POWER_A_OFF = 0x67;

/** Phase A normal after overvoltage. */
export const VA_MAX_OK = 0x40;

/** Phase A above upper threshold. */
export const VA_MAX_OVER = 0x41;

/** Phase A normal after undervoltage. */
export const VA_MIN_OK = 0x42;

/** Phase A below lower threshold. */
export const VA_MIN_UNDER = 0x43;

/** Phase B normal after overvoltage. */
export const VB_MAX_OK = 0x44;

/** Phase B above upper threshold. */
export const VB_MAX_OVER = 0x45;

/** Phase B normal after undervoltage. */
export const VB_MIN_OK = 0x46;

/** Phase B below lower threshold. */
export const VB_MIN_UNDER = 0x47;

/** Phase C normal after overvoltage. */
export const VC_MAX_OK = 0x48;

/** Phase C above upper threshold. */
export const VC_MAX_OVER = 0x49;

/** Phase C normal after undervoltage. */
export const VC_MIN_OK = 0x4a;

/** Phase C below lower threshold. */
export const VC_MIN_UNDER = 0x4b;
