/**
 * Command to request absolute meter values with the integration period set by `DEMAND_INTEGRATION_PERIOD` from the archive.
 * The answer is the uplink command `exAbsCurrentDemand`.
 * When `period` of the request is not the actual one, the answer has no values (`count` is `0`).
 *
 * @packageDocumentation
 *
 * @example
 * ```js
 * import * as getExAbsCurrentDemand from 'jooby-codec/analog/commands/downlink/getExAbsCurrentDemand.js';
 *
 * const parameters = {startTime2000: 850003200, firstIndex: 32, count: 4, channelList: [1], period: 15};
 * const bytes = getExAbsCurrentDemand.toBytes(parameters);
 *
 * // command binary representation
 * console.log(bytes);
 * // output:
 * [31, 55, 6, 53, 136, 32, 4, 1, 15]
 * ```
 *
 * [Command format documentation](https://github.com/jooby-dev/jooby-docs/blob/main/docs/analog/commands/ExAbsCurrentDemand.md#request)
 */

import * as types from '../../../types.js';
import * as command from '../../utils/command.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import {ICurrentDemandRequest, getCurrentDemandRequest, setCurrentDemandRequest} from '../../utils/binary/buffer.js';
import {getExAbsCurrentDemand as commandId} from '../../constants/downlinkIds.js';
import commandNames from '../../constants/downlinkNames.js';


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 3;

const COMMAND_BODY_MAX_SIZE = 10;

export const examples: command.TCommandExamples = {
    '4 values of 15 minutes of channel 1 from 2026.12.08 08:00:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 850003200,
            firstIndex: 32,
            count: 4,
            channelList: [1],
            period: 15
        },
        bytes: [
            0x1f, 0x37, 0x06,
            0x35, 0x88, 0x20, 0x04, 0x01, 0x0f
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): ICurrentDemandRequest => {
    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);
    const parameters = getCurrentDemandRequest(buffer);

    if ( !buffer.isEmpty ) {
        throw new Error('BinaryBuffer is not empty.');
    }

    return parameters;
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full message (header with body)
 */
export const toBytes = ( parameters: ICurrentDemandRequest ): types.TBytes => {
    const buffer: IBinaryBuffer = new BinaryBuffer(COMMAND_BODY_MAX_SIZE, false);

    setCurrentDemandRequest(buffer, parameters);

    return command.toBytes(id, buffer.getBytesToOffset());
};
