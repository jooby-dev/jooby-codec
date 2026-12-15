/**
 * Command for retrieving pulse counter values with the integration period set by `DEMAND_INTEGRATION_PERIOD`.
 * The module sends it on the reporting schedule (`REPORTING_DATA_INTERVAL`) when `DEMAND_INTEGRATION_PERIOD`
 * is `10`, `15` or `30` minutes and hourly data is chosen (`REPORTING_DATA_TYPE`).
 * It is also the answer to the downlink command `getExCurrentDemand`.
 *
 * Each channel has the base `value` and `count - 1` differences.
 * Value `k` (`0` is the base) belongs to the block `firstIndex + k` of the day `startTime2000`.
 * After midnight the module keeps the day before, so `firstIndex + count` may exceed the blocks in a day.
 *
 * @packageDocumentation
 *
 * @example create command instance from command body hex dump
 * ```js
 * import * as exCurrentDemand from 'jooby-codec/analog/commands/uplink/exCurrentDemand.js';
 *
 * // 1 channel, 3 values of 10 minutes from 2026.12.08 10:50:00 GMT
 * const bytes = [0x35, 0x88, 0x41, 0x03, 0x01, 0x0a, 0xd0, 0x0f, 0x07, 0x07];
 *
 * // decoded payload
 * const parameters = exCurrentDemand.fromBytes(bytes);
 *
 * console.log(parameters);
 * // output:
 * {
 *     startTime2000: 850003200,
 *     firstIndex: 65,
 *     count: 3,
 *     period: 10,
 *     channelList: [
 *         {index: 1, value: 2000, diff: [7, 7]}
 *     ]
 * }
 * ```
 *
 * [Command format documentation](https://github.com/jooby-dev/jooby-docs/blob/main/docs/analog/commands/ExCurrentDemand.md)
 */

import * as types from '../../../types.js';
import * as command from '../../utils/command.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import {ICurrentDemand, getCurrentDemand, setCurrentDemand} from '../../utils/binary/buffer.js';
import {exCurrentDemand as commandId} from '../../constants/uplinkIds.js';
import commandNames from '../../constants/uplinkNames.js';


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 3;

const COMMAND_BODY_MAX_SIZE = 255;

export const examples: command.TCommandExamples = {
    '1 channel, 3 values of 10 minutes from 2026.12.08 10:50:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 850003200,
            firstIndex: 65,
            count: 3,
            period: 10,
            channelList: [
                {index: 1, value: 2000, diff: [7, 7]}
            ]
        },
        bytes: [
            0x1f, 0x36, 0x0a,
            0x35, 0x88, 0x41, 0x03, 0x01, 0x0a, 0xd0, 0x0f, 0x07, 0x07
        ]
    },
    'values after midnight keep the date of the day before (23:50, 00:00, 00:10)': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 850003200,
            firstIndex: 143,
            count: 3,
            period: 10,
            channelList: [
                {index: 1, value: 2400, diff: [7, 7]}
            ]
        },
        bytes: [
            0x1f, 0x36, 0x0a,
            0x35, 0x88, 0x8f, 0x03, 0x01, 0x0a, 0xe0, 0x12, 0x07, 0x07
        ]
    },
    'archive answer without values': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 850089600,
            firstIndex: 5,
            count: 0,
            period: 15,
            channelList: []
        },
        bytes: [
            0x1f, 0x36, 0x06,
            0x35, 0x89, 0x05, 0x00, 0x00, 0x0f
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): ICurrentDemand => {
    if ( bytes.length > COMMAND_BODY_MAX_SIZE ) {
        throw new Error(`Wrong buffer size: ${bytes.length}.`);
    }

    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);

    return getCurrentDemand(buffer);
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full message (header with body)
 */
export const toBytes = ( parameters: ICurrentDemand ): types.TBytes => {
    const buffer: IBinaryBuffer = new BinaryBuffer(COMMAND_BODY_MAX_SIZE, false);

    setCurrentDemand(buffer, parameters);

    return command.toBytes(id, buffer.getBytesToOffset());
};
