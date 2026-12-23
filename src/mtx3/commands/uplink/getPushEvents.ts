/**
 * MTX3 uplink command for `getPushEvents`. The same payload is used in
 * `DATA_RESPONSE` frames (0x51) and `DATA_EVENT` frames (0x5e).
 *
 * The body is a count byte followed by that many 16-byte records.
 * Count 0 is an empty result. The count must match the record array.
 *
 * Voltages are raw 0.1 V integers. `0xffff` decodes to `null`; a measured `0` stays `0`.
 * `time2000` is seconds since 2000-01-01 00:00:00 UTC.
 * `flags` contains boolean fields: `PHASE_A`, `PHASE_B`, `PHASE_C` (bits 0-2),
 * `TIME_OK` (bit 3), `U_VALID` (bit 4), and `INITIAL` (bit 5).
 * Reserved bits 6-7 are ignored on decode and always encoded as zero.
 * Each record ends with `eventStatus`, the MTX event-status bits (uint16, big-endian).
 * Reserved status bit 15 is ignored on decode and encoded as zero.
 *
 * The corresponding downlink command: `getPushEvents`.
 *
 * @packageDocumentation
 *
 * @example
 * ```js
 * import * as getPushEvents from 'jooby-codec/mtx3/commands/uplink/getPushEvents.js';
 *
 * // phase A is 230.0 V; phases B and C were not measured
 * const bytes = [0x01, 0x12, 0x34, 0x01, 0x02, 0x03, 0x04, 0x66, 0x08, 0xfc, 0xff, 0xff, 0xff, 0xff, 0x19, 0x00, 0x41];
 *
 * const parameters = getPushEvents.fromBytes(bytes);
 *
 * console.log(parameters);
 * // output:
 * {
 *     count: 1,
 *     events: [
 *         {
 *             sequence: 4660,
 *             time2000: 16909060,
 *             event: 102,
 *             eventName: 'POWER_A_ON',
 *             voltageA: 2300,
 *             voltageB: null,
 *             voltageC: null,
 *             flags: {
 *                 PHASE_A: true,
 *                 PHASE_B: false,
 *                 PHASE_C: false,
 *                 TIME_OK: true,
 *                 U_VALID: true,
 *                 INITIAL: false
 *             },
 *             eventStatus: {
 *                 CASE_OPEN: true,
 *                 MAGNETIC_ON: false,
 *                 PARAMETERS_UPDATE_REMOTE: false,
 *                 PARAMETERS_UPDATE_LOCAL: false,
 *                 RESTART: false,
 *                 ERROR_ACCESS: false,
 *                 TIME_SET: true,
 *                 TIME_CORRECT: false,
 *                 DEVICE_FAILURE: false,
 *                 CASE_TERMINAL_OPEN: false,
 *                 CASE_MODULE_OPEN: false,
 *                 TARIFF_TABLE_SET: false,
 *                 TARIFF_TABLE_GET: false,
 *                 PROTECTION_RESET_EM: false,
 *                 PROTECTION_RESET_MAGNETIC: false
 *             }
 *         }
 *     ]
 * }
 * ```
 */

import * as types from '../../types.js';
import * as command from '../../../mtx1/utils/command.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import {READ_ONLY} from '../../../mtx1/constants/accessLevels.js';
import {getPushEvents as commandId} from '../../constants/downlinkIds.js';
import commandNames from '../../constants/uplinkNames.js';
import assertInteger from '../../../utils/assertInteger.js';
import {validateRangeCommandPayload} from '../../../utils/validateCommandPayload.js';
import {
    IPushEvent,
    MAX_PUSH_EVENTS,
    PUSH_EVENT_SIZE,
    getPushEvent,
    setPushEvent
} from '../../utils/binary/buffer.js';


interface IGetPushEventResponseParameters {
    count: types.TUint8,
    events: Array<IPushEvent>
}

const COUNT_SIZE = 1;
const MIN_BODY_SIZE = COUNT_SIZE;
const MAX_BODY_SIZE = COUNT_SIZE + (MAX_PUSH_EVENTS * PUSH_EVENT_SIZE);


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 2;
export const maxSize = MAX_BODY_SIZE;
export const accessLevel: types.TAccessLevel = READ_ONLY;
export const isLoraOnly = false;

export const examples: command.TCommandExamples = {
    'no stored events': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            count: 0,
            events: []
        },
        bytes: [
            0x7c, 0x01,
            0x00
        ]
    },
    'phase A on, other readings missing': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            count: 1,
            events: [
                {
                    sequence: 4660,
                    time2000: 16909060,
                    event: 0x66,
                    eventName: 'POWER_A_ON',
                    voltageA: 2300,
                    voltageB: null,
                    voltageC: null,
                    flags: {
                        PHASE_A: true,
                        PHASE_B: false,
                        PHASE_C: false,
                        TIME_OK: true,
                        U_VALID: true,
                        INITIAL: false
                    },
                    eventStatus: {
                        CASE_OPEN: true,
                        MAGNETIC_ON: false,
                        PARAMETERS_UPDATE_REMOTE: false,
                        PARAMETERS_UPDATE_LOCAL: false,
                        RESTART: false,
                        ERROR_ACCESS: false,
                        TIME_SET: true,
                        TIME_CORRECT: false,
                        DEVICE_FAILURE: false,
                        CASE_TERMINAL_OPEN: false,
                        CASE_MODULE_OPEN: false,
                        TARIFF_TABLE_SET: false,
                        TARIFF_TABLE_GET: false,
                        PROTECTION_RESET_EM: false,
                        PROTECTION_RESET_MAGNETIC: false
                    }
                }
            ]
        },
        bytes: [
            0x7c, 0x11,
            0x01,
            0x12, 0x34, 0x01, 0x02, 0x03, 0x04, 0x66, 0x08, 0xfc, 0xff, 0xff, 0xff, 0xff, 0x19, 0x00, 0x41
        ]
    },
    'phase B off with a measured zero': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            count: 1,
            events: [
                {
                    sequence: 4661,
                    time2000: 16909061,
                    event: 0x65,
                    eventName: 'POWER_B_OFF',
                    voltageA: null,
                    voltageB: 0,
                    voltageC: null,
                    flags: {
                        PHASE_A: false,
                        PHASE_B: true,
                        PHASE_C: false,
                        TIME_OK: true,
                        U_VALID: true,
                        INITIAL: false
                    },
                    eventStatus: {
                        CASE_OPEN: false,
                        MAGNETIC_ON: false,
                        PARAMETERS_UPDATE_REMOTE: false,
                        PARAMETERS_UPDATE_LOCAL: false,
                        RESTART: false,
                        ERROR_ACCESS: false,
                        TIME_SET: false,
                        TIME_CORRECT: false,
                        DEVICE_FAILURE: false,
                        CASE_TERMINAL_OPEN: true,
                        CASE_MODULE_OPEN: false,
                        TARIFF_TABLE_SET: false,
                        TARIFF_TABLE_GET: false,
                        PROTECTION_RESET_EM: false,
                        PROTECTION_RESET_MAGNETIC: true
                    }
                }
            ]
        },
        bytes: [
            0x7c, 0x11,
            0x01,
            0x12, 0x35, 0x01, 0x02, 0x03, 0x05, 0x65, 0xff, 0xff, 0x00, 0x00, 0xff, 0xff, 0x1a, 0x42, 0x00
        ]
    },
    'missing reading followed by all phases on': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            count: 2,
            events: [
                {
                    sequence: 4660,
                    time2000: 16909060,
                    event: 0x66,
                    eventName: 'POWER_A_ON',
                    voltageA: 2300,
                    voltageB: null,
                    voltageC: null,
                    flags: {
                        PHASE_A: true,
                        PHASE_B: false,
                        PHASE_C: false,
                        TIME_OK: true,
                        U_VALID: true,
                        INITIAL: false
                    },
                    eventStatus: {
                        CASE_OPEN: true,
                        MAGNETIC_ON: false,
                        PARAMETERS_UPDATE_REMOTE: false,
                        PARAMETERS_UPDATE_LOCAL: false,
                        RESTART: false,
                        ERROR_ACCESS: false,
                        TIME_SET: true,
                        TIME_CORRECT: false,
                        DEVICE_FAILURE: false,
                        CASE_TERMINAL_OPEN: false,
                        CASE_MODULE_OPEN: false,
                        TARIFF_TABLE_SET: false,
                        TARIFF_TABLE_GET: false,
                        PROTECTION_RESET_EM: false,
                        PROTECTION_RESET_MAGNETIC: false
                    }
                },
                {
                    sequence: 4662,
                    time2000: 16909062,
                    event: 0x3d,
                    eventName: 'POWER_ALL_ON',
                    voltageA: 2300,
                    voltageB: 2301,
                    voltageC: 2302,
                    flags: {
                        PHASE_A: true,
                        PHASE_B: true,
                        PHASE_C: true,
                        TIME_OK: true,
                        U_VALID: true,
                        INITIAL: true
                    },
                    eventStatus: {
                        CASE_OPEN: false,
                        MAGNETIC_ON: false,
                        PARAMETERS_UPDATE_REMOTE: false,
                        PARAMETERS_UPDATE_LOCAL: false,
                        RESTART: false,
                        ERROR_ACCESS: false,
                        TIME_SET: false,
                        TIME_CORRECT: false,
                        DEVICE_FAILURE: false,
                        CASE_TERMINAL_OPEN: false,
                        CASE_MODULE_OPEN: false,
                        TARIFF_TABLE_SET: false,
                        TARIFF_TABLE_GET: false,
                        PROTECTION_RESET_EM: false,
                        PROTECTION_RESET_MAGNETIC: false
                    }
                }
            ]
        },
        bytes: [
            0x7c, 0x21,
            0x02,
            0x12, 0x34, 0x01, 0x02, 0x03, 0x04, 0x66, 0x08, 0xfc, 0xff, 0xff, 0xff, 0xff, 0x19, 0x00, 0x41,
            0x12, 0x36, 0x01, 0x02, 0x03, 0x06, 0x3d, 0x08, 0xfc, 0x08, 0xfd, 0x08, 0xfe, 0x3f, 0x00, 0x00
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): IGetPushEventResponseParameters => {
    if ( !Array.isArray(bytes) ) {
        throw new Error('Invalid getPushEvents body: array expected.');
    }

    validateRangeCommandPayload(name, bytes, {min: MIN_BODY_SIZE, max: MAX_BODY_SIZE});

    const count = assertInteger(bytes[0], 0, MAX_PUSH_EVENTS, 'getPushEvents count');
    const expectedSize = COUNT_SIZE + (count * PUSH_EVENT_SIZE);

    if ( bytes.length !== expectedSize ) {
        throw new Error(`Invalid getPushEvents body size: expected ${expectedSize} bytes for count ${count}, got ${bytes.length}.`);
    }

    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);

    buffer.getUint8();

    const events: Array<IPushEvent> = [];

    for ( let index = 0; index < count; index++ ) {
        events.push(getPushEvent(buffer));
    }

    return {count, events};
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full command (header with body)
 */
export const toBytes = ( parameters: IGetPushEventResponseParameters ): types.TBytes => {
    if ( !parameters || !Array.isArray(parameters.events) ) {
        throw new Error('Invalid getPushEvents: events array expected.');
    }

    const count = assertInteger(parameters.count, 0, MAX_PUSH_EVENTS, 'getPushEvents count');

    if ( parameters.events.length !== count ) {
        throw new Error(`Invalid getPushEvents count: expected events.length ${parameters.events.length}, got ${count}.`);
    }

    const buffer: IBinaryBuffer = new BinaryBuffer(COUNT_SIZE + (count * PUSH_EVENT_SIZE), false);

    buffer.setUint8(count);

    for ( const event of parameters.events ) {
        setPushEvent(buffer, event);
    }

    return command.toBytes(id, buffer.data);
};
