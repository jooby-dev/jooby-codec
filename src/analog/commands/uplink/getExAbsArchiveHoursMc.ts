/**
 * Command for retrieving hourly consumption (absolute values) of device channels from the archive.
 *
 * Each channel carries its pulse coefficient before the base `value`.
 * Missing archive readings are `null`; `0` is a valid reading.
 * Encoding `null` restores the protocol missing-value marker.
 * This applies to the base `value`; `diff` entries are preserved as received.
 *
 * @packageDocumentation
 *
 * @example
 * ```js
 * import * as getExAbsArchiveHoursMc from 'jooby-codec/analog/commands/uplink/getExAbsArchiveHoursMc.js';
 *
 * // response to getExAbsArchiveHoursMc downlink command
 * const bytes = [
 *     0x2f, 0x97, 0x2c, 0x0f,
 *     0x83, 0x83, 0x01, 0x0a,
 *     0x82, 0x08, 0x0a,
 *     0x80, 0x08, 0x0a,
 *     0x84, 0x0c, 0x0a
 * ];
 *
 * // decoded payload
 * const parameters = getExAbsArchiveHoursMc.fromBytes(bytes);
 *
 * console.log(parameters);
 * // output:
 * {
 *     startTime2000: 756648000,
 *     hours: 2,
 *     channelList: [
 *         {diff: [10], value: 131, pulseCoefficient: 100, index: 1},
 *         {diff: [10], value: 8, pulseCoefficient: 10, index: 2},
 *         {diff: [10], value: 8, pulseCoefficient: 1, index: 3},
 *         {diff: [10], value: 12, pulseCoefficient: 1000, index: 4}
 *     ]
 * }
 * ```
 *
 * [Command format documentation](https://github.com/jooby-dev/jooby-docs/blob/main/docs/analog/commands/GetExAbsArchiveHoursMC.md#response)
 */

import * as types from '../../../types.js';
import * as command from '../../utils/command.js';
import {TTime2000, getTime2000FromDate, getDateFromTime2000} from '../../utils/time.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import {
    IArchiveChannelHourAbsoluteValue,
    getDate,
    setDate,
    getHours,
    setHours,
    getChannelsAbsoluteValuesWithHourDiff,
    setChannelsAbsoluteValuesWithHourDiff
} from '../../utils/binary/buffer.js';
import {getExAbsArchiveHoursMc as commandId} from '../../constants/uplinkIds.js';
import commandNames from '../../constants/uplinkNames.js';


interface IGetArchiveHoursMcResponseParameters {
    channelList: Array<IArchiveChannelHourAbsoluteValue>;

    /**
     * Start date for requested day pulse counter's values.
     */
    startTime2000: TTime2000;

    /**
     * Number of hours.
     */
    hours: types.TUint8;
}


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 3;

// date 2 bytes, hour 1 byte, channelList - 1 byte, so max channelList = 4
// max hours diff - 7 (3 bit value)
// 4 + (4 channelList * (1 byte of pulse coefficient + 5 bytes of hour value)) + (4 * 5 bytes of diff * 7 max hours diff)
const COMMAND_BODY_MAX_SIZE = 168;

export const examples: command.TCommandExamples = {
    'valid zero base with unchanged diff marker': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 756648000,
            hours: 2,
            channelList: [{diff: [4294967295], value: 0, pulseCoefficient: 10, index: 1}]
        },
        bytes: [0x1f, 0x0c, 0x0b, 0x2f, 0x97, 0x2c, 0x01, 0x82, 0x00, 0xff, 0xff, 0xff, 0xff, 0x0f]
    },
    'valid zero reading': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 756648000,
            hours: 1,
            channelList: [{diff: [], value: 0, pulseCoefficient: 10, index: 1}]
        },
        bytes: [0x1f, 0x0c, 0x06, 0x2f, 0x97, 0x0c, 0x01, 0x82, 0x00]
    },
    'missing reading (null)': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 756648000,
            hours: 1,
            channelList: [{diff: [], value: null, pulseCoefficient: 10, index: 1}]
        },
        bytes: [0x1f, 0x0c, 0x0a, 0x2f, 0x97, 0x0c, 0x01, 0x82, 0xff, 0xff, 0xff, 0xff, 0x0f]
    },
    '1 channel at 2023.12.23 12:00:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 756648000,
            hours: 2,
            channelList: [{diff: [128], value: 342457, pulseCoefficient: 100, index: 1}]
        },
        bytes: [
            0x1f, 0x0c, 0x0a,
            0x2f, 0x97, 0x2c, 0x01, 0x83, 0xb9, 0xf3, 0x14, 0x80, 0x01
        ]
    },
    '4 channels at 2023.12.23 12:00:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 756648000,
            hours: 2,
            channelList: [
                {diff: [10], value: 131, pulseCoefficient: 100, index: 1},
                {diff: [10], value: 8, pulseCoefficient: 10, index: 2},
                {diff: [10], value: 8, pulseCoefficient: 1, index: 3},
                {diff: [10], value: 12, pulseCoefficient: 1000, index: 4}
            ]
        },
        bytes: [
            0x1f, 0x0c, 0x11,
            0x2f, 0x97, 0x2c, 0x0f,
            0x83, 0x83, 0x01, 0x0a,
            0x82, 0x08, 0x0a,
            0x80, 0x08, 0x0a,
            0x84, 0x0c, 0x0a
        ]
    },
    '1 channel, 8 hours at 2025.12.20 04:00:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 819518400,
            hours: 8,
            channelList: [{diff: [12, 15, 18, 21, 24, 27, 30], value: 1000018, pulseCoefficient: 10, index: 1}]
        },
        bytes: [
            0x1f, 0x0c, 0x0f,
            0x33, 0x94, 0xe4, 0x01, 0x82, 0xd2, 0x84, 0x3d, 0x0c, 0x0f, 0x12, 0x15, 0x18, 0x1b, 0x1e
        ]
    },
    'empty result at 2023.11.19 00:00:00 GMT': {
        id,
        name,
        headerSize,
        parameters: {
            startTime2000: 752889600,
            hours: 0,
            channelList: []
        },
        bytes: [
            0x1f, 0x0c, 0x04,
            0x2f, 0x6a, 0x00, 0x00
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): IGetArchiveHoursMcResponseParameters => {
    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);
    const date = getDate(buffer);
    const {hour, hours} = getHours(buffer);
    const channelList = getChannelsAbsoluteValuesWithHourDiff(buffer, hours, true);

    date.setUTCHours(hour);

    return {startTime2000: getTime2000FromDate(date), hours, channelList};
};


/**
 * Encode command parameters.
 *
 * @param parameters - command payload
 * @returns full message (header with body)
 */
export const toBytes = ( parameters: IGetArchiveHoursMcResponseParameters ): types.TBytes => {
    const buffer: IBinaryBuffer = new BinaryBuffer(COMMAND_BODY_MAX_SIZE, false);

    const {startTime2000, hours, channelList} = parameters;
    const date = getDateFromTime2000(startTime2000);

    // outdated JavaScript callers and JSON fixtures may omit the field or set it to null, which would be silently written as 0x00
    channelList.forEach(({index, pulseCoefficient}) => {
        if ( pulseCoefficient === undefined || pulseCoefficient === null ) {
            throw new Error(
                `getExAbsArchiveHoursMc: channel ${index} has no pulseCoefficient. `
                + 'The response carries a pulse coefficient before each channel value; set it on every channel.'
            );
        }
    });

    setDate(buffer, date);
    setHours(buffer, date.getUTCHours(), hours);
    setChannelsAbsoluteValuesWithHourDiff(buffer, channelList, true);

    return command.toBytes(id, buffer.getBytesToOffset());
};
