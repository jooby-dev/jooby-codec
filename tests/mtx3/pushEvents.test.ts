import {describe, expect, test} from '@jest/globals';

import BinaryBuffer, {IBinaryBuffer} from '../../src/utils/binary/BinaryBuffer.js';
import * as events from '../../src/mtx1/constants/events.js';
import eventNames from '../../src/mtx1/constants/eventNames.js';
import * as pushEventFlags from '../../src/mtx3/constants/pushEventFlags.js';
import * as constants from '../../src/mtx3/constants/index.js';
import * as uplinkIds from '../../src/mtx3/constants/uplinkIds.js';
import * as downlinkIds from '../../src/mtx3/constants/downlinkIds.js';
import uplinkNames from '../../src/mtx3/constants/uplinkNames.js';
import downlinkNames from '../../src/mtx3/constants/downlinkNames.js';
import * as accessLevels from '../../src/mtx1/constants/accessLevels.js';
import {IEventStatus} from '../../src/mtx1/utils/binary/buffer.js';
import {
    IPushEvent,
    PUSH_EVENT_SIZE,
    getPushEvent,
    setPushEvent
} from '../../src/mtx3/utils/binary/buffer.js';
import * as getMeterInfo from '../../src/mtx1/commands/uplink/getMeterInfo.js';
import * as getPushEventCommand from '../../src/mtx3/commands/uplink/getPushEvents.js';
import * as getPushEventRequest from '../../src/mtx3/commands/downlink/getPushEvents.js';
import * as downlinkCommands from '../../src/mtx3/commands/downlink/index.js';
import * as downlink from '../../src/mtx3/message/downlink.js';
import * as uplink from '../../src/mtx3/message/uplink.js';
import {frame} from '../../src/mtx3/utils/index.js';
import {isValidFrame} from '../mtx1/helpers/frameValidation.js';
import * as dataSegment from '../../src/analog/commands/uplink/dataSegment.js';
import {IDataSegment} from '../../src/analog/utils/binary/buffer.js';
import DataSegmentsCollector from '../../src/analog/utils/DataSegmentsCollector.js';
import {splitBytesToDataSegments} from '../../src/analog/utils/splitBytesToDataSegments.js';


const clearEventStatus: IEventStatus = {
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
};

const recordABytes = [0x12, 0x34, 0x01, 0x02, 0x03, 0x04, 0x66, 0x08, 0xfc, 0xff, 0xff, 0xff, 0xff, 0x19, 0x00, 0x41];
const recordA: IPushEvent = {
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
    eventStatus: {...clearEventStatus, CASE_OPEN: true, TIME_SET: true}
};

const recordBBytes = [0x12, 0x35, 0x01, 0x02, 0x03, 0x05, 0x65, 0xff, 0xff, 0x00, 0x00, 0xff, 0xff, 0x1a, 0x42, 0x00];
const recordB: IPushEvent = {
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
    eventStatus: {...clearEventStatus, CASE_TERMINAL_OPEN: true, PROTECTION_RESET_MAGNETIC: true}
};

const recordCBytes = [0x12, 0x36, 0x01, 0x02, 0x03, 0x06, 0x3d, 0x08, 0xfc, 0x08, 0xfd, 0x08, 0xfe, 0x3f, 0x00, 0x00];
const recordC: IPushEvent = {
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
    eventStatus: {...clearEventStatus}
};

const recordDBytes = [0x12, 0x37, 0x01, 0x02, 0x03, 0x07, 0x3c, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x1f, 0x01, 0x00];
const recordD: IPushEvent = {
    sequence: 4663,
    time2000: 16909063,
    event: 0x3c,
    eventName: 'POWER_ALL_OFF',
    voltageA: 0,
    voltageB: 0,
    voltageC: 0,
    flags: {
        PHASE_A: true,
        PHASE_B: true,
        PHASE_C: true,
        TIME_OK: true,
        U_VALID: true,
        INITIAL: false
    },
    eventStatus: {...clearEventStatus, DEVICE_FAILURE: true}
};

const recordEBytes = [0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x4b, 0xff, 0xff, 0x00, 0x00, 0xff, 0xfe, 0x3c, 0x7f, 0xff];
const recordE: IPushEvent = {
    sequence: 65535,
    time2000: 4294967295,
    event: 0x4b,
    eventName: 'VC_MIN_UNDER',
    voltageA: null,
    voltageB: 0,
    voltageC: 65534,
    flags: {
        PHASE_A: false,
        PHASE_B: false,
        PHASE_C: true,
        TIME_OK: true,
        U_VALID: true,
        INITIAL: true
    },
    eventStatus: {
        CASE_OPEN: true,
        MAGNETIC_ON: true,
        PARAMETERS_UPDATE_REMOTE: true,
        PARAMETERS_UPDATE_LOCAL: true,
        RESTART: true,
        ERROR_ACCESS: true,
        TIME_SET: true,
        TIME_CORRECT: true,
        DEVICE_FAILURE: true,
        CASE_TERMINAL_OPEN: true,
        CASE_MODULE_OPEN: true,
        TARIFF_TABLE_SET: true,
        TARIFF_TABLE_GET: true,
        PROTECTION_RESET_EM: true,
        PROTECTION_RESET_MAGNETIC: true
    }
};

const recordFBytes = [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0xee, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x03, 0x00, 0x00];
const recordF: IPushEvent = {
    sequence: 0,
    time2000: 0,
    event: 0xee,
    eventName: undefined,
    voltageA: null,
    voltageB: null,
    voltageC: null,
    flags: {
        PHASE_A: true,
        PHASE_B: true,
        PHASE_C: false,
        TIME_OK: false,
        U_VALID: false,
        INITIAL: false
    },
    eventStatus: {...clearEventStatus}
};

const records = [
    [recordABytes, recordA],
    [recordBBytes, recordB],
    [recordCBytes, recordC],
    [recordDBytes, recordD],
    [recordEBytes, recordE],
    [recordFBytes, recordF]
] as const;

const createBuffer = ( dataOrLength: Array<number> | number, isLittleEndian = false ): IBinaryBuffer => {
    const buffer: IBinaryBuffer = new BinaryBuffer(dataOrLength, isLittleEndian);

    return buffer;
};

const read = ( bytes: Array<number> ): IPushEvent => getPushEvent(createBuffer(bytes));

const write = ( event: IPushEvent ): Array<number> => {
    const buffer = createBuffer(PUSH_EVENT_SIZE);

    setPushEvent(buffer, event);

    return buffer.data;
};


describe('MTX3 push event records', () => {
    test.each(records)('decodes a literal record', (bytes, event) => {
        const buffer = createBuffer(bytes);
        const decoded = getPushEvent(buffer);

        expect(decoded).toEqual(event);
        expect(buffer.offset).toBe(PUSH_EVENT_SIZE);
    });

    test.each(records)('encodes a literal record', (bytes, event) => {
        const buffer = createBuffer(PUSH_EVENT_SIZE);

        setPushEvent(buffer, event);

        expect(buffer.data).toEqual(bytes);
        expect(buffer.offset).toBe(PUSH_EVENT_SIZE);
    });

    test('reads and writes 16 bytes per record', () => {
        const bytes = [...recordABytes, ...recordBBytes];
        const buffer = createBuffer(bytes);

        expect(getPushEvent(buffer)).toEqual(recordA);
        expect(buffer.offset).toBe(PUSH_EVENT_SIZE);
        expect(getPushEvent(buffer)).toEqual(recordB);
        expect(buffer.offset).toBe(PUSH_EVENT_SIZE * 2);

        const encoded = createBuffer(PUSH_EVENT_SIZE * 2);

        setPushEvent(encoded, recordA);
        setPushEvent(encoded, recordB);

        expect(encoded.data).toEqual(bytes);
        expect(encoded.offset).toBe(PUSH_EVENT_SIZE * 2);
    });

    test.each(records)('keeps record words big-endian when the buffer default is little-endian', (bytes, event) => {
        const buffer = createBuffer(bytes, true);
        const encoded = createBuffer(PUSH_EVENT_SIZE, true);

        expect(getPushEvent(buffer)).toEqual(event);
        setPushEvent(encoded, event);
        expect(encoded.data).toEqual(bytes);
    });

    test.each([
        ['CASE_OPEN', 0x00, 0x01],
        ['MAGNETIC_ON', 0x00, 0x02],
        ['PARAMETERS_UPDATE_REMOTE', 0x00, 0x04],
        ['PARAMETERS_UPDATE_LOCAL', 0x00, 0x08],
        ['RESTART', 0x00, 0x10],
        ['ERROR_ACCESS', 0x00, 0x20],
        ['TIME_SET', 0x00, 0x40],
        ['TIME_CORRECT', 0x00, 0x80],
        ['DEVICE_FAILURE', 0x01, 0x00],
        ['CASE_TERMINAL_OPEN', 0x02, 0x00],
        ['CASE_MODULE_OPEN', 0x04, 0x00],
        ['TARIFF_TABLE_SET', 0x08, 0x00],
        ['TARIFF_TABLE_GET', 0x10, 0x00],
        ['PROTECTION_RESET_EM', 0x20, 0x00],
        ['PROTECTION_RESET_MAGNETIC', 0x40, 0x00]
    ] as const)('stores eventStatus %s in the trailing big-endian word', (flag, high, low) => {
        const bytes = [...recordABytes.slice(0, 14), high, low];
        const event = {...recordA, eventStatus: {...clearEventStatus, [flag]: true}};

        expect(read(bytes)).toEqual(event);
        expect(write(event)).toEqual(bytes);
    });

    test.each([
        [0x80, 0x00, clearEventStatus, 0x00, 0x00],
        [0xff, 0xff, recordE.eventStatus, 0x7f, 0xff]
    ] as const)('ignores reserved eventStatus bit 15 without treating the word as a reading marker', (high, low, status, encodedHigh, encodedLow) => {
        const decoded = read([...recordABytes.slice(0, 14), high, low]);

        expect(decoded.eventStatus).toEqual(status);
        expect(write(decoded)).toEqual([...recordABytes.slice(0, 14), encodedHigh, encodedLow]);
    });

    test.each([undefined, null, [], 0, 65535, '0x0041'])('rejects eventStatus %p before writing', eventStatus => {
        const buffer = createBuffer(PUSH_EVENT_SIZE);

        expect(() => setPushEvent(buffer, {...recordA, eventStatus: eventStatus as never})).toThrow(
            'Invalid push event eventStatus: object expected.'
        );
        expect(buffer.offset).toBe(0);
        expect(buffer.data).toEqual(new Array(PUSH_EVENT_SIZE).fill(0));
    });

    test.each(Object.keys(clearEventStatus))('rejects a non-boolean eventStatus %s before writing', flag => {
        const buffer = createBuffer(PUSH_EVENT_SIZE);

        expect(() => setPushEvent(buffer, {...recordA, eventStatus: {...recordA.eventStatus, [flag]: 1}})).toThrow(
            `Invalid push event eventStatus ${flag}: boolean expected.`
        );
        expect(buffer.offset).toBe(0);
    });

    test.each([
        [0, [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]],
        [0x01020304, [0x00, 0x00, 0x01, 0x02, 0x03, 0x04, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]],
        [0x80000000, [0x00, 0x00, 0x80, 0x00, 0x00, 0x00, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]],
        [0xffffffff, [0x00, 0x00, 0xff, 0xff, 0xff, 0xff, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]]
    ])('preserves unsigned time2000 %i', (time2000, bytes) => {
        const decoded = read(bytes);

        expect(typeof decoded.time2000).toBe('number');
        expect(decoded.time2000).toBe(time2000);
        expect(write(decoded)).toEqual(bytes);
    });

    test.each([
        [0, [0x00, 0x00, 0x00, 0x00, 0x00, 0x02, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]],
        [0x1234, [0x12, 0x34, 0x00, 0x00, 0x00, 0x02, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]],
        [0xffff, [0xff, 0xff, 0x00, 0x00, 0x00, 0x02, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x00, 0x00, 0x00]]
    ])('preserves sequence %i', (sequence, bytes) => {
        const decoded = read(bytes);

        expect(typeof decoded.sequence).toBe('number');
        expect(decoded.sequence).toBe(sequence);
        expect(decoded.sequence).not.toBeNull();
        expect(write(decoded)).toEqual(bytes);
    });

    test.each([
        ['voltageA', 7],
        ['voltageB', 9],
        ['voltageC', 11]
    ])('%s keeps null, zero, and the numeric bounds', (field, offset) => {
        const samples = [
            [null, 0xff, 0xff],
            [0, 0x00, 0x00],
            [1, 0x00, 0x01],
            [2300, 0x08, 0xfc],
            [65534, 0xff, 0xfe]
        ] as const;

        samples.forEach(([value, high, low]) => {
            const bytes = [0x00, 0x01, 0x00, 0x00, 0x00, 0x02, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x0c, 0x00, 0x00];

            bytes[offset] = high;
            bytes[offset + 1] = low;

            const decoded = read(bytes);

            expect(decoded[field]).toBe(value);
            expect(write(decoded)).toEqual(bytes);
        });
    });

    test('keeps a numeric voltage when U_VALID is clear', () => {
        const bytes = [0x00, 0x01, 0x01, 0x02, 0x03, 0x04, 0x66, 0x08, 0xfc, 0xff, 0xff, 0xff, 0xff, 0x09, 0x00, 0x00];
        const decoded = read(bytes);

        expect(decoded.flags.U_VALID).toBe(false);
        expect(decoded.voltageA).toBe(2300);
        expect(write(decoded)).toEqual(bytes);
    });

    test('keeps time2000 when TIME_OK is clear', () => {
        const decoded = read(recordABytes.map((byte, index) => (index === 13 ? 0x11 : byte)));

        expect(decoded.flags.TIME_OK).toBe(false);
        expect(decoded.time2000).toBe(16909060);
    });

    test('keeps an unknown event byte and its name absent', () => {
        const decoded = read(recordFBytes);

        expect(decoded.event).toBe(0xee);
        expect(decoded.eventName).toBeUndefined();
        expect(Object.prototype.hasOwnProperty.call(decoded, 'eventName')).toBe(true);
        expect(write(decoded)).toEqual(recordFBytes);
        expect(write({...decoded, eventName: 'NOT_SERIALIZED'})).toEqual(recordFBytes);
        expect(write({...recordA, eventName: undefined})).toEqual(recordABytes);
    });

    test('preserves all defined flags and clears reserved bits for every flag byte', () => {
        for ( let flags = 0; flags <= 0xff; flags++ ) {
            const bytes = [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x66, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, flags, 0x00, 0x00];

            expect(read(bytes).flags).toEqual({
                PHASE_A: !!(flags & 0x01),
                PHASE_B: !!(flags & 0x02),
                PHASE_C: !!(flags & 0x04),
                TIME_OK: !!(flags & 0x08),
                U_VALID: !!(flags & 0x10),
                INITIAL: !!(flags & 0x20)
            });
            expect(write(read(bytes))).toEqual([...bytes.slice(0, 13), flags & 0x3f, ...bytes.slice(14)]);
        }
    });

    test.each([undefined, 65535, -1, 1.5, NaN, 65536])('rejects voltage %p', value => {
        expect(() => write({...recordA, voltageA: value as never})).toThrow('Invalid push event voltageA');
        expect(() => write({...recordA, voltageB: value as never})).toThrow('Invalid push event voltageB');
        expect(() => write({...recordA, voltageC: value as never})).toThrow('Invalid push event voltageC');
    });

    test.each([-1, 256, 1.5, NaN, undefined, null, [], '0x19'])('rejects flags %p', flags => {
        expect(() => write({...recordA, flags: flags as never})).toThrow('Invalid push event flags');
    });

    test.each([
        'PHASE_A', 'PHASE_B', 'PHASE_C', 'TIME_OK', 'U_VALID', 'INITIAL'
    ])('rejects a non-boolean %s flag before writing', flag => {
        const buffer = createBuffer(PUSH_EVENT_SIZE);

        expect(() => setPushEvent(buffer, {...recordA, flags: {...recordA.flags, [flag]: 1}})).toThrow(
            `Invalid push event flags ${flag}: boolean expected.`
        );
        expect(buffer.offset).toBe(0);
    });

    test.each([
        ['sequence', -1],
        ['sequence', 65536],
        ['sequence', 1.5],
        ['sequence', NaN],
        ['sequence', undefined],
        ['time2000', -1],
        ['time2000', 4294967296],
        ['time2000', 1.5],
        ['time2000', NaN],
        ['time2000', undefined],
        ['event', -1],
        ['event', 256],
        ['event', 1.5],
        ['event', NaN],
        ['event', undefined]
    ])('rejects %s %p', (field, value) => {
        expect(() => write({...recordA, [field]: value})).toThrow(`Invalid push event ${field}`);
    });

    test('rejects a missing record and does not mutate the input', () => {
        const buffer = createBuffer(PUSH_EVENT_SIZE);
        const input = {...recordA};

        expect(() => setPushEvent(buffer, undefined as never)).toThrow('Invalid push event: record expected.');
        expect(() => setPushEvent(buffer, null as never)).toThrow('Invalid push event: record expected.');

        setPushEvent(buffer, input);

        expect(input).toEqual(recordA);
        expect(buffer.offset).toBe(PUSH_EVENT_SIZE);
    });

    test.each([14, 15])('rejects a record of %i bytes before reading or writing', size => {
        const shortBytes = recordABytes.slice(0, size);
        const reading = createBuffer(shortBytes);
        const writing = createBuffer(size);

        expect(() => getPushEvent(reading)).toThrow(`Invalid push event size: expected 16 bytes, available ${size}.`);
        expect(reading.offset).toBe(0);
        expect(() => setPushEvent(writing, recordA)).toThrow(`Invalid push event size: expected 16 bytes, available ${size}.`);
        expect(writing.offset).toBe(0);
        expect(writing.data).toEqual(new Array(size).fill(0));
    });

    test('exports MTX3 event constants and push flags without changing legacy event codes', () => {
        expect(pushEventFlags.PHASE_A).toBe(0x01);
        expect(pushEventFlags.PHASE_B).toBe(0x02);
        expect(pushEventFlags.PHASE_C).toBe(0x04);
        expect(pushEventFlags.TIME_OK).toBe(0x08);
        expect(pushEventFlags.U_VALID).toBe(0x10);
        expect(pushEventFlags.PHASE_MASK).toBe(0x07);
        expect(pushEventFlags.PHASE_SHIFT).toBe(0);
        expect(pushEventFlags.INITIAL).toBe(0x20);
        expect(pushEventFlags.RESERVED_MASK).toBe(0xc0);
        expect(constants.events.POWER_ALL_OFF).toBe(0x3c);
        expect(constants.events.POWER_A_ON).toBe(0x66);
        expect(constants.events.VC_MIN_UNDER).toBe(0x4b);
        expect(constants.pushEventFlags.TIME_OK).toBe(pushEventFlags.TIME_OK);

        expect(events.POWER_A_OFF).toBe(0x58);
        expect(events.POWER_A_ON).toBe(0x59);
        expect(events.T_MAX_OK).toBe(0x44);
        expect(events.F_MAX_OK).toBe(0x48);
        expect(events.CROSS_ZERO_EN_T1).toBe(0x62);
        expect(eventNames[0x66]).toBe('CALIBRATION_FLAG_SET');
        expect(eventNames[0x44]).toBe('T_MAX_OK');
        expect(eventNames[0x3c]).not.toBe('POWER_ALL_OFF');
    });
});


describe('MTX3 getPushEvents command', () => {
    const commandA = [
        0x7c, 0x11, 0x01,
        ...recordABytes
    ];
    const commandAB = [
        0x7c, 0x21, 0x02,
        ...recordABytes,
        ...recordBBytes
    ];
    const eightRecords = [recordA, recordB, recordC, recordD, recordE, recordF, recordA, recordB];
    const eightBytes = [
        ...recordABytes,
        ...recordBBytes,
        ...recordCBytes,
        ...recordDBytes,
        ...recordEBytes,
        ...recordFBytes,
        ...recordABytes,
        ...recordBBytes
    ];

    test('shares downlink id 0x7c and response body limits 1, 17, and 129', () => {
        expect(downlinkIds.getPushEvents).toBe(0x7c);
        expect(uplinkIds.getPushEvents).toBe(0x7c);
        expect(getPushEventCommand.id).toBe(0x7c);
        expect(getPushEventRequest.id).toBe(0x7c);
        expect(getPushEventCommand.name).toBe('getPushEvents');
        expect(getPushEventRequest.name).toBe('getPushEvents');
        expect(uplinkNames[0x7c]).toBe('getPushEvents');
        expect(downlinkNames[0x7c]).toBe('getPushEvents');
        expect(getPushEventCommand.headerSize).toBe(2);
        expect(getPushEventRequest.headerSize).toBe(2);
        expect(getPushEventCommand.maxSize).toBe(129);
        expect(getPushEventRequest.maxSize).toBe(3);
        expect(getPushEventCommand.accessLevel).toBe(accessLevels.READ_ONLY);
        expect(getPushEventRequest.accessLevel).toBe(accessLevels.READ_ONLY);
        expect(getPushEventCommand.isLoraOnly).toBe(false);
        expect(downlinkCommands.getPushEvents).toBe(getPushEventRequest);
        expect(uplinkIds).not.toHaveProperty('pushEvents');
        expect(downlink.fromBytesMap[0x7c]).toBe(getPushEventRequest.fromBytes);
        expect(downlink.toBytesMap[0x7c]).toBe(getPushEventRequest.toBytes);
        expect(uplink.fromBytesMap[0x7c]).toBe(getPushEventCommand.fromBytes);
        expect(uplink.toBytesMap[0x7c]).toBe(getPushEventCommand.toBytes);
    });

    test('encodes the request as a big-endian sequence and a count', () => {
        expect(getPushEventRequest.toBytes({fromSequence: 0, maxCount: 8})).toEqual([0x7c, 0x03, 0x00, 0x00, 0x08]);
        expect(getPushEventRequest.fromBytes([0x00, 0x00, 0x08])).toEqual({fromSequence: 0, maxCount: 8});
        expect(getPushEventRequest.toBytes({fromSequence: 0x1234, maxCount: 2})).toEqual([0x7c, 0x03, 0x12, 0x34, 0x02]);
        expect(getPushEventRequest.fromBytes([0x12, 0x34, 0x02])).toEqual({fromSequence: 0x1234, maxCount: 2});
        expect(getPushEventRequest.toBytes({fromSequence: 65535, maxCount: 1})).toEqual([0x7c, 0x03, 0xff, 0xff, 0x01]);
    });

    test('rejects a request outside 1..8 or a body that is not 3 bytes', () => {
        expect(() => getPushEventRequest.fromBytes([0x00, 0x00, 0x00])).toThrow('Invalid getPushEvents maxCount: expected integer 1..8, got 0.');
        expect(() => getPushEventRequest.fromBytes([0x00, 0x00, 0x09])).toThrow('Invalid getPushEvents maxCount: expected integer 1..8, got 9.');
        expect(() => getPushEventRequest.toBytes({fromSequence: 0, maxCount: 0})).toThrow('expected integer 1..8');
        expect(() => getPushEventRequest.toBytes({fromSequence: 1.5, maxCount: 1})).toThrow('fromSequence');
        expect(() => getPushEventRequest.toBytes(undefined as never)).toThrow('parameters expected');
        expect(() => getPushEventRequest.fromBytes([0x00, 0x00])).toThrow('Wrong buffer size for getPushEvents');
    });

    test('encodes and decodes an empty result and one, two, and eight records', () => {
        expect(getPushEventCommand.toBytes({count: 0, events: []})).toEqual([0x7c, 0x01, 0x00]);
        expect(getPushEventCommand.fromBytes([0x00])).toEqual({count: 0, events: []});

        expect(getPushEventCommand.toBytes({count: 1, events: [recordA]})).toEqual(commandA);
        expect(getPushEventCommand.fromBytes([0x01, ...recordABytes])).toEqual({count: 1, events: [recordA]});
        expect(commandA[1]).toBe(0x11);
        expect(commandA[2]).toBe(0x01);

        expect(getPushEventCommand.toBytes({count: 2, events: [recordA, recordB]})).toEqual(commandAB);
        expect(getPushEventCommand.fromBytes([0x02, ...recordABytes, ...recordBBytes])).toEqual({
            count: 2,
            events: [recordA, recordB]
        });
        expect(commandAB[1]).toBe(0x21);

        expect(eightBytes).toHaveLength(128);
        expect(getPushEventCommand.toBytes({count: 8, events: eightRecords})).toEqual([0x7c, 0x81, 0x08, ...eightBytes]);
        expect(getPushEventCommand.fromBytes([0x08, ...eightBytes])).toEqual({count: 8, events: eightRecords});
    });

    test('preserves order, duplicates, and the input records', () => {
        const inputEvents = [recordB, recordA, recordA];
        const before = inputEvents.map(event => ({...event}));

        expect(getPushEventCommand.fromBytes(getPushEventCommand.toBytes({count: 3, events: inputEvents}).slice(2))).toEqual({
            count: 3,
            events: inputEvents
        });
        expect(inputEvents).toEqual(before);
    });

    test.each([
        [[]],
        [new Array(130).fill(0)],
        [new Array(146).fill(0)]
    ])('rejects body length %i', body => {
        expect(() => getPushEventCommand.fromBytes(body)).toThrow('Wrong buffer size for getPushEvents');
    });

    test.each([
        [[0x01]],
        [[0x01, ...new Array(14).fill(0)]],
        [[0x02, ...new Array(16).fill(0)]],
        [[0x00, 0x00]],
        [new Array(127).fill(0)]
    ])('rejects a count that does not match the body', body => {
        expect(() => getPushEventCommand.fromBytes(body)).toThrow('Invalid getPushEvents body size:');
    });

    test('rejects a count that does not match the events array', () => {
        expect(() => getPushEventCommand.toBytes({count: 1, events: []})).toThrow('expected events.length 0, got 1');
        expect(() => getPushEventCommand.toBytes({count: 0, events: [recordA]})).toThrow('expected events.length 1, got 0');
        expect(() => getPushEventCommand.toBytes({count: 9, events: new Array(9).fill(recordA)})).toThrow(
            'Invalid getPushEvents count: expected integer 0..8, got 9.'
        );
        expect(() => getPushEventCommand.fromBytes([0x09])).toThrow('Invalid getPushEvents count: expected integer 0..8, got 9.');
        expect(() => getPushEventCommand.toBytes(undefined as never)).toThrow('events array expected');
        expect(() => getPushEventCommand.toBytes({count: 0, events: undefined as never})).toThrow('events array expected');
        expect(() => getPushEventCommand.fromBytes(undefined as never)).toThrow('Invalid getPushEvents body: array expected.');
    });

    test.each([1, 8])('rejects a fully sparse events array of length %i', count => {
        const inputEvents = new Array<IPushEvent>(count);

        expect(() => getPushEventCommand.toBytes({count, events: inputEvents})).toThrow('Invalid push event: record expected.');
    });

    test.each([0, 1, 2])('rejects a missing event at index %i', missingIndex => {
        const inputEvents = new Array<IPushEvent>(3);

        [recordA, recordB, recordC].forEach((event, index) => {
            if ( index !== missingIndex ) {
                inputEvents[index] = event;
            }
        });

        expect(() => getPushEventCommand.toBytes({count: 3, events: inputEvents})).toThrow('Invalid push event: record expected.');
        expect(inputEvents).toHaveLength(3);
        expect(missingIndex in inputEvents).toBe(false);
    });

    test('rejects an explicitly undefined event', () => {
        expect(() => getPushEventCommand.toBytes({count: 1, events: [undefined as never]})).toThrow('Invalid push event: record expected.');
    });

    test('rejects a voltage marker passed as a number', () => {
        expect(() => getPushEventCommand.toBytes({
            count: 1,
            events: [{...recordA, voltageA: 65535 as never}]
        })).toThrow('Invalid push event voltageA');
        expect(() => getPushEventCommand.toBytes({
            count: 1,
            events: [{...recordB, voltageB: undefined as never}]
        })).toThrow('Invalid push event voltageB');
        expect(() => getPushEventCommand.toBytes({
            count: 1,
            events: [{...recordD, voltageC: 1.5 as never}]
        })).toThrow('Invalid push event voltageC');
    });

    test('dispatches the response and leaves getMeterInfo in place', () => {
        const encoded = uplink.toBytes([
            {id: 0x7c, parameters: {count: 1, events: [recordA]}},
            {id: getMeterInfo.id, parameters: {ten: 0}}
        ], {messageId: 1, accessLevel: accessLevels.READ_ONLY});
        const decoded = uplink.fromBytes(encoded);

        expect('commands' in decoded).toBe(true);

        if ( !('commands' in decoded) ) {
            return;
        }

        expect(decoded.commands).toHaveLength(2);
        expect(decoded.commands[0]).toMatchObject({
            id: 0x7c,
            name: 'getPushEvents',
            parameters: {count: 1, events: [recordA]}
        });
        expect(decoded.commands[1]).toMatchObject({
            id: 0x7a,
            name: 'getMeterInfo',
            parameters: {ten: 0}
        });

        const separate = uplink.toBytes([
            {id: 0x7c, parameters: {count: 1, events: [recordA]}},
            {id: 0x7c, parameters: {count: 2, events: [recordB, recordC]}}
        ], {messageId: 4, accessLevel: accessLevels.READ_ONLY});
        const separateDecoded = uplink.fromBytes(separate);

        if ( !('commands' in separateDecoded) ) {
            throw new Error('Expected a valid uplink message.');
        }

        expect(separateDecoded.commands[0]).toMatchObject({parameters: {count: 1, events: [recordA]}});
        expect(separateDecoded.commands[1]).toMatchObject({parameters: {count: 2, events: [recordB, recordC]}});
    });

    test('keeps a malformed response error and decodes the following command', () => {
        const malformed = [0x7c, 0x01, 0x01];
        const encoded = uplink.toBytes([
            {command: {id: 0x7c, bytes: malformed}, error: 'malformed response'},
            {id: getMeterInfo.id, parameters: {ten: 0}}
        ], {messageId: 3, accessLevel: accessLevels.READ_ONLY});
        const decoded = uplink.fromBytes(encoded);

        if ( !('commands' in decoded) ) {
            throw new Error('Expected a valid uplink message.');
        }

        expect(decoded.commands).toEqual([
            {
                command: {id: 0x7c, name: 'getPushEvents', headerSize: 2, bytes: malformed},
                error: 'Invalid getPushEvents body size: expected 17 bytes for count 1, got 1.'
            },
            {
                id: getMeterInfo.id,
                name: 'getMeterInfo',
                headerSize: 2,
                bytes: getMeterInfo.toBytes({ten: 0}),
                parameters: {ten: 0}
            }
        ]);
    });

    test.each([
        ['DATA_RESPONSE', 0x51],
        ['DATA_EVENT', 0x5e]
    ] as const)('roundtrips push events in a %s frame', (typeName, type) => {
        const aesKey = new Array<number>(16).fill(0);
        const parameters = {count: 1, events: [recordA]};
        const payload = uplink.toBytes([{id: getPushEventCommand.id, parameters}], {
            accessLevel: getPushEventCommand.accessLevel, aesKey
        });
        const bytes = frame.toBytes(payload, {type: constants.frameTypes[typeName]});

        expect(bytes[1]).toBe(type);
        const decoded = isValidFrame(frame.fromBytes(bytes));
        expect(decoded.header).toMatchObject({type, typeName});
        expect(uplink.fromBytes(decoded.payload, {aesKey})).toMatchObject({
            commands: [{id: getPushEventCommand.id, parameters}]
        });
    });

    test('roundtrips eight records through encryption and analog data segments', () => {
        const aesKey = new Array<number>(16).fill(0);
        const parameters = {count: 8, events: eightRecords};
        const encoded = uplink.toBytes([
            {id: getPushEventCommand.id, parameters}
        ], {messageId: 5, accessLevel: accessLevels.READ_ONLY, aesKey});
        const segments = splitBytesToDataSegments(encoded, {segmentationSessionId: 2, maxSegmentSize: 50}) as Array<IDataSegment>;
        const collector = new DataSegmentsCollector();
        let reassembled: Array<number> = [];

        expect(encoded).toHaveLength(146);
        expect(segments).toHaveLength(3);

        segments.reverse().forEach(segment => {
            const commandBytes = dataSegment.toBytes(segment);
            const decodedSegment = dataSegment.fromBytes(commandBytes.slice(dataSegment.headerSize));

            expect(decodedSegment.data.length).toBeLessThanOrEqual(50);
            reassembled = collector.push(decodedSegment);
        });

        expect(reassembled).toEqual(encoded);
        expect(uplink.fromBytes(reassembled, {aesKey})).toMatchObject({
            messageId: 5,
            accessLevel: accessLevels.READ_ONLY,
            commands: [{id: getPushEventCommand.id, name: 'getPushEvents', parameters}]
        });
    });

    test('dispatches the downlink request on the same id', () => {
        const encoded = downlink.toBytes([
            {id: 0x7c, parameters: {fromSequence: 0x1234, maxCount: 2}}
        ], {messageId: 2, accessLevel: accessLevels.READ_ONLY});
        const decoded = downlink.fromBytes(encoded);

        expect('commands' in decoded).toBe(true);

        if ( !('commands' in decoded) ) {
            return;
        }

        expect(decoded.commands[0]).toMatchObject({
            id: 0x7c,
            name: 'getPushEvents',
            parameters: {fromSequence: 0x1234, maxCount: 2}
        });
    });
});
