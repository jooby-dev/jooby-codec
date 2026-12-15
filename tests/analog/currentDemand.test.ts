import {describe, expect, test} from '@jest/globals';

import * as exCurrentDemand from '../../src/analog/commands/uplink/exCurrentDemand.js';
import * as exAbsCurrentDemand from '../../src/analog/commands/uplink/exAbsCurrentDemand.js';
import * as getExCurrentDemand from '../../src/analog/commands/downlink/getExCurrentDemand.js';
import * as setParameter from '../../src/analog/commands/downlink/setParameter.js';
import * as getParameter from '../../src/analog/commands/uplink/getParameter.js';
import * as uplinkMessage from '../../src/analog/message/uplink.js';
import getBytesFromHex from '../../src/utils/getBytesFromHex.js';
import {DEMAND_INTEGRATION_PERIOD} from '../../src/analog/constants/deviceParameters.js';


describe('Analog demand integration period (parameter 66)', () => {
    test.each([0, 10, 15, 30, 60])('setParameter / getParameter keep %i minutes', period => {
        const parameters = {id: DEMAND_INTEGRATION_PERIOD, data: {period}};
        const setBytes = setParameter.toBytes(parameters as never);

        expect(setBytes).toEqual([0x03, 0x02, 0x42, period]);
        expect(setParameter.fromBytes(setBytes.slice(setParameter.headerSize))).toMatchObject(parameters);

        const getBytes = getParameter.toBytes(parameters as never);

        expect(getParameter.fromBytes(getBytes.slice(getParameter.headerSize))).toMatchObject(parameters);
    });
});


describe('Analog exCurrentDemand / exAbsCurrentDemand', () => {
    test('the request encodes the archive window', () => {
        expect(getExCurrentDemand.toBytes({
            startTime2000: 850003200,
            firstIndex: 65,
            count: 3,
            channelList: [1],
            period: 10
        })).toEqual([0x1f, 0x36, 0x06, 0x35, 0x88, 0x41, 0x03, 0x01, 0x0a]);
    });

    test('an answer for another integration period names the channels of the request but has no values', () => {
        // archive request for 15 minutes while 10 is set
        const parameters = exCurrentDemand.fromBytes([0x00, 0x21, 0x01, 0x00, 0x01, 0x0f]);

        expect(parameters).toStrictEqual({
            startTime2000: 0,
            firstIndex: 1,
            count: 0,
            period: 15,
            channelList: []
        });
    });


    test('every channel of the absolute command has its pulse coefficient', () => {
        // 2 channels, 2 values each
        const bytes = [0x35, 0x88, 0x41, 0x02, 0x03, 0x0a, 0x82, 0x07, 0x01, 0x84, 0x08, 0x02];
        const parameters = exAbsCurrentDemand.fromBytes(bytes);

        expect(parameters.channelList).toStrictEqual([
            {index: 1, pulseCoefficient: 10, value: 7, diff: [1]},
            {index: 2, pulseCoefficient: 1000, value: 8, diff: [2]}
        ]);
        expect(exAbsCurrentDemand.toBytes(parameters).slice(exAbsCurrentDemand.headerSize)).toEqual(bytes);
    });

    test.each([
        // archive request for 15 minutes while 10 is set
        ['another integration period', [0x00, 0x21, 0x01, 0x00, 0x01, 0x0f, 0x82], 15],
        // no data for the actual integration period, the pulse coefficient still follows
        ['no data', [0x00, 0x21, 0x01, 0x00, 0x00, 0x0a, 0x82], 10]
    ])('an absolute answer without values (%s) has no channels', (_, bytes, period) => {
        expect(exAbsCurrentDemand.fromBytes(bytes)).toStrictEqual({
            startTime2000: 0,
            firstIndex: 1,
            count: 0,
            period,
            channelList: []
        });
    });

    test('the uplink message decodes the real frame from the module', () => {
        // 10 minutes: exCurrentDemand followed by lastEvent
        const {commands}: {commands: Array<unknown>} = uplinkMessage.fromBytes(getBytesFromHex('1f 36 0a 35 88 41 03 01 0a d0 0f 07 07 62 b8 04 83')) as never;

        expect(commands[0]).toMatchObject({
            id: exCurrentDemand.id,
            name: 'exCurrentDemand',
            parameters: {firstIndex: 65, count: 3, period: 10, channelList: [{index: 1, value: 2000, diff: [7, 7]}]}
        });
    });
});
