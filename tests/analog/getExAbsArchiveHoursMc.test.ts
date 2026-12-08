import {describe, expect, test} from '@jest/globals';

import * as getExAbsArchiveHoursMc from '../../src/analog/commands/uplink/getExAbsArchiveHoursMc.js';


const startTime2000 = 756648000;


describe('Analog getExAbsArchiveHoursMc', () => {
    test('rejects an outdated channel without pulseCoefficient', () => {
        expect(() => getExAbsArchiveHoursMc.toBytes({
            startTime2000,
            hours: 2,
            channelList: [{diff: [10], value: 131, index: 1}] as never
        })).toThrow('getExAbsArchiveHoursMc: channel 1 has no pulseCoefficient.');
    });

    test('reports the channel that has no pulseCoefficient', () => {
        expect(() => getExAbsArchiveHoursMc.toBytes({
            startTime2000,
            hours: 2,
            channelList: [
                {diff: [10], value: 131, pulseCoefficient: 100, index: 1},
                {diff: [10], value: 8, index: 2}
            ] as never
        })).toThrow('getExAbsArchiveHoursMc: channel 2 has no pulseCoefficient.');
    });

    test('rejects a channel with null pulseCoefficient from a JSON fixture', () => {
        const parameters = JSON.parse(
            `{"startTime2000": ${startTime2000}, "hours": 2, "channelList": [{"diff": [10], "value": 131, "pulseCoefficient": null, "index": 1}]}`
        ) as never;

        expect(() => getExAbsArchiveHoursMc.toBytes(parameters)).toThrow('getExAbsArchiveHoursMc: channel 1 has no pulseCoefficient.');
    });
});
