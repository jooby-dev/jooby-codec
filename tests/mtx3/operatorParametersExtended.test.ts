import {describe, expect, test} from '@jest/globals';

import BinaryBuffer, {IBinaryBuffer} from '../../src/utils/binary/BinaryBuffer.js';
import {
    IOperatorParametersExtendedInput,
    getDefaultOperatorParametersExtended,
    getOperatorParametersExtended as getParameters,
    setOperatorParametersExtended as setParameters
} from '../../src/mtx3/utils/binary/buffer.js';
import * as getOperatorParametersExtended from '../../src/mtx3/commands/uplink/getOperatorParametersExtended.js';
import * as setOperatorParametersExtended from '../../src/mtx3/commands/downlink/setOperatorParametersExtended.js';
import * as message from '../../src/mtx3/message/index.js';


const disabledPushEventsConfig = {
    PUSH_EVENT_ENABLE: false,
    PUSH_RESET: false,
    PUSH_POWER_ON_OFF_EVENTS: false,
    PUSH_POWER_QUALITY_EVENTS: false,
    PUSH_CRITICAL_STATUS: false
};

const createParameters = ( parameters: Partial<IOperatorParametersExtendedInput> = {} ): IOperatorParametersExtendedInput => ({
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
    pushEventsConfig: {...disabledPushEventsConfig},
    voltageHysteresis: 0,
    ...parameters
});


describe.each([
    {name: 'uplink getOperatorParametersExtended', command: getOperatorParametersExtended, messageLink: message.uplink},
    {name: 'downlink setOperatorParametersExtended', command: setOperatorParametersExtended, messageLink: message.downlink}
])('$name', ({command, messageLink}) => {
    test.each([
        [0x00, false, 0x00],
        [0x04, true, 0x0c],
        [0x08, true, 0x0c],
        [0x0c, true, 0x0c],
        [0xa3, false, 0xa3],
        [0xa7, true, 0xaf],
        [0xab, true, 0xaf],
        [0xaf, true, 0xaf]
    ])('decodes define1 %i and encodes both optoport bits when enabled', (define1, blocked, encodedDefine1) => {
        const parameters = command.fromBytes([1, define1, 0, 5, 0, 0, 0, 0, 0]);
        const otherFlags = (define1 & 0xa3) !== 0;

        expect(parameters).toStrictEqual(createParameters({
            define1: {
                RESET_DAY_MAX_POWER_KEY: otherFlags,
                RESET_MONTH_MAX_POWER_KEY: otherFlags,
                BLOCK_KEY_OPTOPORT: blocked,
                MAGNET_SCREEN_CONST: otherFlags,
                ALLOW_BROWNOUT_INDICATION: otherFlags
            }
        }));
        expect(command.toBytes(parameters)).toStrictEqual([
            command.id, command.maxSize,
            1, encodedDefine1, 0, 5, 0, 0, 0, 0, 0
        ]);
    });

    test('roundtrips event timeouts and push-event configuration at their wire offsets', () => {
        const body = [0x01, 0x00, 0x00, 0x05, 0x02, 0x03, 0x04, 0x15, 0x00];
        const parameters = createParameters({
            timeoutOnPhaseDebounce: 2,
            timeoutOffPhaseDebounce: 3,
            timeoutQualityVoltage: 4,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: true,
                PUSH_RESET: false,
                PUSH_POWER_ON_OFF_EVENTS: true,
                PUSH_POWER_QUALITY_EVENTS: false,
                PUSH_CRITICAL_STATUS: true
            }
        });

        expect(command.fromBytes(body)).toStrictEqual(parameters);
        expect(command.toBytes(parameters)).toStrictEqual([command.id, command.maxSize, ...body]);
    });

    test('roundtrips event timeouts and push-event configuration through the message maps', () => {
        const parameters = createParameters({
            timeoutOnPhaseDebounce: 2,
            timeoutOffPhaseDebounce: 3,
            timeoutQualityVoltage: 4,
            pushEventsConfig: {...disabledPushEventsConfig, PUSH_POWER_QUALITY_EVENTS: true},
            voltageHysteresis: 255
        });
        const aesKey = new Array(16).fill(0);
        const bytes = messageLink.toBytes([{id: command.id, parameters}], {
            messageId: 10,
            accessLevel: command.accessLevel,
            aesKey
        });

        expect(messageLink.fromBytes(bytes, {aesKey})).toMatchObject({
            messageId: 10,
            accessLevel: command.accessLevel,
            commands: [{
                id: command.id,
                parameters,
                bytes: [command.id, 9, 1, 0, 0, 5, 2, 3, 4, 0x08, 0xff]
            }]
        });
    });

    test('preserves voltage hysteresis while clearing unlisted push-event bits', () => {
        const parameters = command.fromBytes([1, 0, 0, 5, 0, 0, 0xaa, 0xff, 0x55]);

        expect(parameters).toStrictEqual(createParameters({
            timeoutQualityVoltage: 0xaa,
            voltageHysteresis: 0x55,
            pushEventsConfig: {
                PUSH_EVENT_ENABLE: true,
                PUSH_RESET: true,
                PUSH_POWER_ON_OFF_EVENTS: true,
                PUSH_POWER_QUALITY_EVENTS: true,
                PUSH_CRITICAL_STATUS: true
            }
        }));
        expect(parameters).not.toHaveProperty('reserved1');
        expect(parameters).not.toHaveProperty('reserved2');
        expect(command.toBytes(parameters)).toStrictEqual([
            command.id, command.maxSize,
            1, 0, 0, 5, 0, 0, 0xaa, 0x1f, 0x55
        ]);
    });

    test.each([
        [0, 255, 0],
        [255, 0, 255]
    ])('preserves event timeout boundaries %i, %i and %i', (timeoutOnPhaseDebounce, timeoutOffPhaseDebounce, timeoutQualityVoltage) => {
        const parameters = createParameters({timeoutOnPhaseDebounce, timeoutOffPhaseDebounce, timeoutQualityVoltage});

        expect(command.toBytes(parameters)).toStrictEqual([
            command.id, command.maxSize,
            1, 0, 0, 5, timeoutOnPhaseDebounce, timeoutOffPhaseDebounce, timeoutQualityVoltage, 0, 0
        ]);

        expect(command.fromBytes(command.toBytes(parameters).slice(command.headerSize))).toStrictEqual(parameters);
    });

    test('uses the previous zero-byte encoding when new properties are omitted', () => {
        const parameters = createParameters();

        delete parameters.timeoutOnPhaseDebounce;
        delete parameters.timeoutOffPhaseDebounce;
        delete parameters.timeoutQualityVoltage;
        delete parameters.pushEventsConfig;
        delete parameters.voltageHysteresis;

        expect(command.toBytes(parameters)).toStrictEqual([
            command.id, command.maxSize,
            1, 0, 0, 5, 0, 0, 0, 0, 0
        ]);
    });

    test.each([
        [new Array(8).fill(0)],
        [new Array(10).fill(0)]
    ])('rejects an invalid body length', body => {
        expect(() => command.fromBytes(body)).toThrow(`Wrong buffer size for ${command.name}: ${body.length}.`);
    });
});


describe('shared extended operator parameter helpers', () => {
    test.each([
        ['PUSH_EVENT_ENABLE', 0x01],
        ['PUSH_RESET', 0x02],
        ['PUSH_POWER_ON_OFF_EVENTS', 0x04],
        ['PUSH_POWER_QUALITY_EVENTS', 0x08],
        ['PUSH_CRITICAL_STATUS', 0x10]
    ] as const)('maps %s to bit mask 0x%s', (flag, mask) => {
        const parameters = createParameters({
            pushEventsConfig: {
                ...disabledPushEventsConfig,
                [flag]: true
            }
        });

        expect(setOperatorParametersExtended.toBytes(parameters).slice(2)).toStrictEqual([
            1, 0, 0, 5, 0, 0, 0, mask, 0
        ]);
    });

    describe.each([
        'timeoutOnPhaseDebounce',
        'timeoutOffPhaseDebounce',
        'timeoutQualityVoltage',
        'voltageHysteresis'
    ])('%s validation', field => {
        test.each([-1, 1.5, 256, null, '1', NaN, Infinity, false])('rejects invalid value %p before writing', value => {
            const parameters = createParameters({[field]: value} as Partial<IOperatorParametersExtendedInput>);
            const buffer: IBinaryBuffer = new BinaryBuffer(new Array(9).fill(0x7f), false);

            expect(() => setParameters(buffer, parameters)).toThrow(`Invalid ${field}: expected integer 0..255`);
            expect(buffer.offset).toBe(0);
            expect(buffer.data).toStrictEqual(new Array(9).fill(0x7f));
        });
    });

    test.each([
        null,
        [],
        true
    ])('rejects invalid pushEventsConfig %p before writing', pushEventsConfig => {
        const parameters = createParameters({pushEventsConfig} as unknown as Partial<IOperatorParametersExtendedInput>);
        const buffer: IBinaryBuffer = new BinaryBuffer(new Array(9).fill(0x7f), false);

        expect(() => setParameters(buffer, parameters)).toThrow('Invalid pushEventsConfig: object expected.');
        expect(buffer.offset).toBe(0);
        expect(buffer.data).toStrictEqual(new Array(9).fill(0x7f));
    });

    test('rejects a nonboolean named push-event flag before writing', () => {
        const parameters = createParameters({
            pushEventsConfig: {
                ...disabledPushEventsConfig,
                PUSH_RESET: 1
            }
        } as unknown as Partial<IOperatorParametersExtendedInput>);
        const buffer: IBinaryBuffer = new BinaryBuffer(new Array(9).fill(0x7f), false);

        expect(() => setParameters(buffer, parameters)).toThrow('Invalid pushEventsConfig PUSH_RESET: boolean expected.');
        expect(buffer.offset).toBe(0);
        expect(buffer.data).toStrictEqual(new Array(9).fill(0x7f));
    });

    test('defaults missing runtime flags to false', () => {
        const parameters = createParameters({
            pushEventsConfig: {PUSH_POWER_QUALITY_EVENTS: true}
        });

        expect(getOperatorParametersExtended.toBytes(parameters).slice(2)).toEqual(setOperatorParametersExtended.toBytes(parameters).slice(2));
        expect(setOperatorParametersExtended.toBytes(parameters).slice(2)).toStrictEqual([
            1, 0, 0, 5, 0, 0, 0, 0x08, 0
        ]);
    });

    test('reads and writes the nine-byte body at a nonzero offset', () => {
        const data = new Array(13).fill(0x7f);
        const writing: IBinaryBuffer = new BinaryBuffer(data, false);
        const parameters = createParameters({
            timeoutOnPhaseDebounce: 2,
            timeoutOffPhaseDebounce: 3,
            timeoutQualityVoltage: 4,
            pushEventsConfig: {...disabledPushEventsConfig, PUSH_RESET: true}
        });

        writing.seek(2);
        setParameters(writing, parameters);

        expect(writing.offset).toBe(11);
        expect(writing.data).toStrictEqual([
            0x7f, 0x7f,
            1, 0, 0, 5, 2, 3, 4, 2, 0,
            0x7f, 0x7f
        ]);

        const reading: IBinaryBuffer = new BinaryBuffer(writing.data, false);

        reading.seek(2);
        expect(getParameters(reading)).toStrictEqual(parameters);
        expect(reading.offset).toBe(11);
    });

    test('includes new fields and no reserved fields in defaults', () => {
        const parameters = getDefaultOperatorParametersExtended();

        expect(parameters).toStrictEqual(createParameters());
        expect(parameters).not.toHaveProperty('reserved1');
        expect(parameters).not.toHaveProperty('reserved2');
    });
});
