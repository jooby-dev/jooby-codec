/**
 * Command for retrieving absolute meter values with the integration period set by `DEMAND_INTEGRATION_PERIOD`.
 * The module sends it on the reporting schedule (`REPORTING_DATA_INTERVAL`) when `DEMAND_INTEGRATION_PERIOD`
 * is `10`, `15` or `30` minutes and hourly data is chosen (`REPORTING_DATA_TYPE`)
 * and absolute data is on (`ABSOLUTE_DATA`, `ABSOLUTE_DATA_ENABLE`).
 * It is also the answer to the downlink command `getExAbsCurrentDemand`.
 *
 * Each channel has its pulse coefficient, the base `value` and `count - 1` differences.
 * Value `k` (`0` is the base) belongs to the block `firstIndex + k` of the day `startTime2000`.
 * After midnight the module keeps the day before, so `firstIndex + count` may exceed the blocks in a day.
 *
 * @packageDocumentation
 *
 * @example create command instance from command body hex dump
 * ```js
 * import * as exAbsCurrentDemand from 'jooby-codec/analog/commands/uplink/exAbsCurrentDemand.js';
 *
 * // 1 channel, 3 values of 10 minutes from 2026.12.08 10:50:00 GMT
 * const bytes = [0x35, 0x88, 0x41, 0x03, 0x01, 0x0a, 0x82, 0xd8, 0x94, 0x03, 0x07, 0x07];
 *
 * // decoded payload
 * const parameters = exAbsCurrentDemand.fromBytes(bytes);
 *
 * console.log(parameters);
 * // output:
 * {
 *     startTime2000: 850003200,
 *     firstIndex: 65,
 *     count: 3,
 *     period: 10,
 *     channelList: [
 *         {index: 1, pulseCoefficient: 10, value: 51800, diff: [7, 7]}
 *     ]
 * }
 * ```
 *
 * [Command format documentation](https://github.com/jooby-dev/jooby-docs/blob/main/docs/analog/commands/ExAbsCurrentDemand.md)
 */

import * as types from '../../../types.js';
import * as command from '../../utils/command.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import {IAbsoluteCurrentDemand, getCurrentDemand, setCurrentDemand} from '../../utils/binary/buffer.js';
import {exAbsCurrentDemand as commandId} from '../../constants/uplinkIds.js';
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
                {index: 1, pulseCoefficient: 10, value: 51800, diff: [7, 7]}
            ]
        },
        bytes: [
            0x1f, 0x37, 0x0c,
            0x35, 0x88, 0x41, 0x03, 0x01, 0x0a, 0x82, 0xd8, 0x94, 0x03, 0x07, 0x07
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): IAbsoluteCurrentDemand => {
    if ( bytes.length > COMMAND_BODY_MAX_SIZE ) {
        throw new Error(`Wrong buffer size: ${bytes.length}.`);
    }

    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);

    return getCurrentDemand(buffer, true);
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full message (header with body)
 */
export const toBytes = ( parameters: IAbsoluteCurrentDemand ): types.TBytes => {
    const buffer: IBinaryBuffer = new BinaryBuffer(COMMAND_BODY_MAX_SIZE, false);

    setCurrentDemand(buffer, parameters, true);

    return command.toBytes(id, buffer.getBytesToOffset());
};
