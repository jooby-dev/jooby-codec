/**
 * MTX3 downlink request for stored voltage push events.
 *
 * The body is `fromSequence` (uint16, big-endian) and `maxCount` (uint8, 1..8).
 * `fromSequence` 0 starts at the oldest available record. Other values are inclusive.
 *
 * The corresponding uplink command: `getPushEvents`.
 *
 * @packageDocumentation
 *
 * @example
 * ```js
 * import * as getPushEvents from 'jooby-codec/mtx3/commands/downlink/getPushEvents.js';
 *
 * const parameters = getPushEvents.fromBytes([0x12, 0x34, 0x02]);
 *
 * console.log(parameters);
 * // output:
 * {
 *     fromSequence: 4660,
 *     maxCount: 2
 * }
 * ```
 */

import * as types from '../../types.js';
import * as command from '../../../mtx1/utils/command.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import assertInteger from '../../../utils/assertInteger.js';
import validateCommandPayload from '../../../utils/validateCommandPayload.js';
import {READ_ONLY} from '../../../mtx1/constants/accessLevels.js';
import {getPushEvents as commandId} from '../../constants/downlinkIds.js';
import commandNames from '../../constants/downlinkNames.js';
import {MAX_PUSH_EVENTS} from '../../utils/binary/buffer.js';


interface IGetPushEventParameters {
    fromSequence: types.TUint16,
    maxCount: types.TUint8
}

const MAX_SEQUENCE = 0xffff;


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 2;
export const maxSize = 3;
export const accessLevel: types.TAccessLevel = READ_ONLY;
export const isLoraOnly = false;

export const examples: command.TCommandExamples = {
    'oldest records, maximum count': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            fromSequence: 0,
            maxCount: 8
        },
        bytes: [
            0x7c, 0x03,
            0x00, 0x00, 0x08
        ]
    },
    'inclusive sequence 0x1234, two records': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            fromSequence: 0x1234,
            maxCount: 2
        },
        bytes: [
            0x7c, 0x03,
            0x12, 0x34, 0x02
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): IGetPushEventParameters => {
    validateCommandPayload(name, bytes, maxSize);

    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);
    const fromSequence = buffer.getUint16(false);
    const maxCount = buffer.getUint8();

    assertInteger(maxCount, 1, MAX_PUSH_EVENTS, 'getPushEvents maxCount');

    return {fromSequence, maxCount};
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full command (header with body)
 */
export const toBytes = ( parameters: IGetPushEventParameters ): types.TBytes => {
    if ( !parameters ) {
        throw new Error('Invalid getPushEvents: parameters expected.');
    }

    assertInteger(parameters.fromSequence, 0, MAX_SEQUENCE, 'getPushEvents fromSequence');
    assertInteger(parameters.maxCount, 1, MAX_PUSH_EVENTS, 'getPushEvents maxCount');

    const buffer: IBinaryBuffer = new BinaryBuffer(maxSize, false);

    buffer.setUint16(parameters.fromSequence, false);
    buffer.setUint8(parameters.maxCount);

    return command.toBytes(id, buffer.data);
};
