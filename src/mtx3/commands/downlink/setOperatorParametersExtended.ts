/**
 * Downlink command to set the extended operator parameters.
 *
 * @packageDocumentation
 *
 * @example
 * ```js
 * import * as setOperatorParametersExtended from 'jooby-codec/mtx3/commands/downlink/setOperatorParametersExtended.js';
 *
 * const parameters = {
 *     timeoutRelayOn: 1,
 *     define1: {
 *         RESET_DAY_MAX_POWER_KEY: false,
 *         RESET_MONTH_MAX_POWER_KEY: false,
 *         BLOCK_KEY_OPTOPORT: false,
 *         MAGNET_SCREEN_CONST: false,
 *         ALLOW_BROWNOUT_INDICATION: false
 *     },
 *     timeoutRelayKey: 0,
 *     timeoutRelayAuto: 5,
 *     timeoutOnPhaseDebounce: 2,
 *     timeoutOffPhaseDebounce: 3,
 *     timeoutQualityVoltage: 4,
 *     pushEventsConfig: {
 *         PUSH_EVENT_ENABLE: true,
 *         PUSH_RESET: false,
 *         PUSH_POWER_ON_OFF_EVENTS: true,
 *         PUSH_POWER_QUALITY_EVENTS: false,
 *         PUSH_CRITICAL_STATUS: true
 *     },
 *     voltageHysteresis: 5
 * };
 *
 * const bytes = setOperatorParametersExtended.toBytes(parameters);
 *
 * // command binary representation
 * console.log(bytes);
 * // output:
 * [64, 9, 1, 0, 0, 5, 2, 3, 4, 21, 5]
 * ```
 *
 * [Command format documentation](https://github.com/jooby-dev/jooby-docs/blob/main/docs/mtx3/commands/SetOperatorParametersExtended.md#request)
 */

import * as types from '../../types.js';
import BinaryBuffer, {IBinaryBuffer} from '../../../utils/binary/BinaryBuffer.js';
import * as command from '../../../mtx1/utils/command.js';
import {READ_WRITE} from '../../../mtx1/constants/accessLevels.js';
import {
    IOperatorParametersExtended,
    IOperatorParametersExtendedInput,
    OPERATOR_PARAMETERS_EXTENDED_SIZE,
    getOperatorParametersExtended,
    setOperatorParametersExtended
} from '../../utils/binary/buffer.js';
import validateCommandPayload from '../../../utils/validateCommandPayload.js';
import {setOperatorParametersExtended as commandId} from '../../constants/downlinkIds.js';
import commandNames from '../../constants/downlinkNames.js';


export const id: types.TCommandId = commandId;
export const name: types.TCommandName = commandNames[commandId];
export const headerSize = 2;
export const maxSize = OPERATOR_PARAMETERS_EXTENDED_SIZE;
export const accessLevel: types.TAccessLevel = READ_WRITE;
export const isLoraOnly = false;

export const examples: command.TCommandExamples = {
    'simple request': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            timeoutRelayOn: 1,
            define1: {
                RESET_DAY_MAX_POWER_KEY: false,
                RESET_MONTH_MAX_POWER_KEY: false,
                BLOCK_KEY_OPTOPORT: false,
                MAGNET_SCREEN_CONST: false,
                ALLOW_BROWNOUT_INDICATION: false
            },
            timeoutRelayKey: 0,
            timeoutRelayAuto: 5,
            timeoutOnPhaseDebounce: 0,
            timeoutOffPhaseDebounce: 0,
            timeoutQualityVoltage: 0,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: false,
                PUSH_RESET: false,
                PUSH_POWER_ON_OFF_EVENTS: false,
                PUSH_POWER_QUALITY_EVENTS: false,
                PUSH_CRITICAL_STATUS: false
            },
            voltageHysteresis: 0
        },
        bytes: [
            0x40, 0x09,
            0x01,
            0x00, // define1 mask
            0x00,
            0x05,
            0x00, // timeoutOnPhaseDebounce
            0x00, // timeoutOffPhaseDebounce
            0x00, // timeoutQualityVoltage
            0x00, // pushEventsConfig
            0x00 // voltageHysteresis
        ]
    },
    'optoport button control enabled request': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            timeoutRelayOn: 1,
            define1: {
                RESET_DAY_MAX_POWER_KEY: false,
                RESET_MONTH_MAX_POWER_KEY: false,
                BLOCK_KEY_OPTOPORT: true,
                MAGNET_SCREEN_CONST: false,
                ALLOW_BROWNOUT_INDICATION: false
            },
            timeoutRelayKey: 0,
            timeoutRelayAuto: 5,
            timeoutOnPhaseDebounce: 0,
            timeoutOffPhaseDebounce: 0,
            timeoutQualityVoltage: 0,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: false,
                PUSH_RESET: false,
                PUSH_POWER_ON_OFF_EVENTS: false,
                PUSH_POWER_QUALITY_EVENTS: false,
                PUSH_CRITICAL_STATUS: false
            },
            voltageHysteresis: 0
        },
        bytes: [
            0x40, 0x09,
            0x01,
            0x0c, // BLOCK_KEY_OPTOPORT: bit 2 and bit 3
            0x00,
            0x05,
            0x00, // timeoutOnPhaseDebounce
            0x00, // timeoutOffPhaseDebounce
            0x00, // timeoutQualityVoltage
            0x00, // pushEventsConfig
            0x00 // voltageHysteresis
        ]
    },
    'all define1 flags enabled request': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            timeoutRelayOn: 1,
            define1: {
                RESET_DAY_MAX_POWER_KEY: true,
                RESET_MONTH_MAX_POWER_KEY: true,
                BLOCK_KEY_OPTOPORT: true,
                MAGNET_SCREEN_CONST: true,
                ALLOW_BROWNOUT_INDICATION: true
            },
            timeoutRelayKey: 0,
            timeoutRelayAuto: 5,
            timeoutOnPhaseDebounce: 0,
            timeoutOffPhaseDebounce: 0,
            timeoutQualityVoltage: 0,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: false,
                PUSH_RESET: false,
                PUSH_POWER_ON_OFF_EVENTS: false,
                PUSH_POWER_QUALITY_EVENTS: false,
                PUSH_CRITICAL_STATUS: false
            },
            voltageHysteresis: 0
        },
        bytes: [
            0x40, 0x09,
            0x01,
            0xaf, // all define1 flags, including both BLOCK_KEY_OPTOPORT bits
            0x00,
            0x05,
            0x00, // timeoutOnPhaseDebounce
            0x00, // timeoutOffPhaseDebounce
            0x00, // timeoutQualityVoltage
            0x00, // pushEventsConfig
            0x00 // voltageHysteresis
        ]
    },
    'push events configured request': {
        id,
        name,
        headerSize,
        maxSize,
        accessLevel,
        parameters: {
            timeoutRelayOn: 1,
            define1: {
                RESET_DAY_MAX_POWER_KEY: false,
                RESET_MONTH_MAX_POWER_KEY: false,
                BLOCK_KEY_OPTOPORT: false,
                MAGNET_SCREEN_CONST: false,
                ALLOW_BROWNOUT_INDICATION: false
            },
            timeoutRelayKey: 0,
            timeoutRelayAuto: 5,
            timeoutOnPhaseDebounce: 2,
            timeoutOffPhaseDebounce: 3,
            timeoutQualityVoltage: 4,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: true,
                PUSH_RESET: false,
                PUSH_POWER_ON_OFF_EVENTS: true,
                PUSH_POWER_QUALITY_EVENTS: false,
                PUSH_CRITICAL_STATUS: true
            },
            voltageHysteresis: 5
        },
        bytes: [
            0x40, 0x09,
            0x01,
            0x00, // define1 mask
            0x00,
            0x05,
            0x02, // timeoutOnPhaseDebounce
            0x03, // timeoutOffPhaseDebounce
            0x04, // timeoutQualityVoltage
            0x15, // pushEventsConfig
            0x05 // voltageHysteresis
        ]
    }
};


/**
 * Decode command parameters.
 *
 * @param bytes - only body (without header)
 * @returns command payload
 */
export const fromBytes = ( bytes: types.TBytes ): IOperatorParametersExtended => {
    validateCommandPayload(name, bytes, maxSize);

    const buffer: IBinaryBuffer = new BinaryBuffer(bytes, false);

    return getOperatorParametersExtended(buffer);
};


/**
 * Encode command parameters.
 *
 * @param parameters - command parameters
 * @returns full message (header with body)
 */
export const toBytes = ( parameters: IOperatorParametersExtendedInput ): types.TBytes => {
    const buffer: IBinaryBuffer = new BinaryBuffer(maxSize, false);

    setOperatorParametersExtended(buffer, parameters);

    return command.toBytes(id, buffer.data);
};
