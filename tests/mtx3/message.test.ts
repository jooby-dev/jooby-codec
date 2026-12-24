/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable no-param-reassign */
/* eslint-disable max-len */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import {describe, test} from '@jest/globals';

import * as message from '../../src/mtx3/message/index.js';
import * as downlinkCommands from '../../src/mtx3/commands/downlink/index.js';
import * as uplinkCommands from '../../src/mtx3/commands/uplink/index.js';
// import * as accessLevels from '../../src/mtx1/constants/accessLevels.js';
import * as frameTypes from '../../src/mtx1/constants/frameTypes.js';
import {checkMessage, TMessageList} from '../mtx1/message.test.js';


const downlinkMessages: TMessageList = [
    {
        name: 'getEnergy',
        hex: '0a 13 14 ee 60 6a d8 13 2a 14 34 b6 a4 a1 1b 5d 92 3b',
        frameHex: '7e 50 aa aa ff ff 0a 7d 33 14 ee 60 6a d8 7d 33 2a 14 34 b6 a4 a1 1b 5d 92 3b 77 3f 7e',
        messageId: 10,
        accessLevel: downlinkCommands.getEnergy.accessLevel,
        commands: [
            downlinkCommands.getEnergy.examples['simple request']
        ],
        lrc: 0x49,
        crc: 0x3f77,
        frameType: frameTypes.DATA_REQUEST,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getOperatorParametersExtended',
        hex: '0a 13 c4 8d a8 85 69 3a 11 17 ac 56 fa 46 f0 cc 2a 94',
        frameHex: '7e 50 aa aa ff ff 0a 7d 33 c4 8d a8 85 69 3a 7d 31 17 ac 56 fa 46 f0 cc 2a 94 95 75 7e',
        messageId: 10,
        accessLevel: downlinkCommands.getOperatorParametersExtended.accessLevel,
        commands: [
            downlinkCommands.getOperatorParametersExtended.examples['simple request']
        ],
        lrc: 0x79,
        crc: 0x7595,
        frameType: frameTypes.DATA_REQUEST,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'setOperatorParameters',
        hex: '0a 12 96 47 d0 20 3b ad 40 62 ff 98 d6 cf 55 01 c3 c4 22 0c 2e 12 c7 73 f8 23 b3 51 c2 f7 7d a9 56 76 3b 2c de 60 5c e8 90 a3 e4 ce e1 76 f8 49 52 40 74 61 2e da 5c 95 90 16 92 ec 4e 4e 35 2e 3a 96 6c 61 c4 1f bf 6f b0 f2 97 65 46 f8 45 e6 2d 4a 18 46 72 bc 8d 76 03 9d bb 71 84 81 af 7c 7c 6e ab 48 65 47 bb c2 85 20 67 35 e6 e8 c1 7d 35 b6',
        frameHex: '7e 50 aa aa ff ff 0a 12 96 47 d0 20 3b ad 40 62 ff 98 d6 cf 55 01 c3 c4 22 0c 2e 12 c7 73 f8 23 b3 51 c2 f7 7d 5d a9 56 76 3b 2c de 60 5c e8 90 a3 e4 ce e1 76 f8 49 52 40 74 61 2e da 5c 95 90 16 92 ec 4e 4e 35 2e 3a 96 6c 61 c4 1f bf 6f b0 f2 97 65 46 f8 45 e6 2d 4a 18 46 72 bc 8d 76 03 9d bb 71 84 81 af 7c 7c 6e ab 48 65 47 bb c2 85 20 67 35 e6 e8 c1 7d 5d 35 b6 5a 79 7e',
        messageId: 10,
        accessLevel: downlinkCommands.setOperatorParameters.accessLevel,
        commands: [
            downlinkCommands.setOperatorParameters.examples['set default operator parameters request']
        ],
        lrc: 0x3c,
        crc: 0x795a,
        frameType: frameTypes.DATA_REQUEST,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'setOperatorParametersExtended',
        hex: '0a 12 00 b3 e2 55 db 0d c3 ca 3f 77 96 bf 89 8b 73 dc',
        frameHex: '7e 50 aa aa ff ff 0a 12 00 b3 e2 55 db 0d c3 ca 3f 77 96 bf 89 8b 73 dc 82 22 7e',
        messageId: 10,
        accessLevel: downlinkCommands.setOperatorParametersExtended.accessLevel,
        commands: [
            downlinkCommands.setOperatorParametersExtended.examples['simple request']
        ],
        lrc: 0x0a,
        crc: 0x2282,
        frameType: frameTypes.DATA_REQUEST,
        source: 0xffff,
        destination: 0xaaaa
    }
];

const uplinkMessages: TMessageList = [
    {
        name: 'getCurrentStatusMeter',
        hex: '0a 13 cd 8b 0b ef e9 3a 93 85 80 a9 7f 29 e6 fd ea a7 2f 65 27 8a 47 4c e7 12 3d c0 b4 8e 6e 7e 4e 02 08 e1 30 97 d1 3d 0e d6 39 9c fc ed 2e e6 9c dd',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 cd 8b 0b ef e9 3a 93 85 80 a9 7f 29 e6 fd ea a7 2f 65 27 8a 47 4c e7 12 3d c0 b4 8e 6e 7d 5e 4e 02 08 e1 30 97 d1 3d 0e d6 39 9c fc ed 2e e6 9c dd 04 4f 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getCurrentStatusMeter.accessLevel,
        commands: [
            uplinkCommands.getCurrentStatusMeter.examples['simple response']
        ],
        lrc: 0xd2,
        crc: 0x4f04,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getCurrentValues with neutral',
        hex: '0a 13 ff 1a 78 5a c9 f1 27 a6 22 6a c8 2f 2d dd d8 dc d8 fa 47 ff df 8e d4 55 6a b4 84 aa 73 5a 04 13 52 ab cf e2 61 65 b0 7e 52 d3 7a 1b 73 34 6c f9 92 5f 1c cc f9 5a d9 98 88 e8 8b 2a 5a b7 17 b4',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 ff 1a 78 5a c9 f1 27 a6 22 6a c8 2f 2d dd d8 dc d8 fa 47 ff df 8e d4 55 6a b4 84 aa 73 5a 04 7d 33 52 ab cf e2 61 65 b0 7d 5e 52 d3 7a 1b 73 34 6c f9 92 5f 1c cc f9 5a d9 98 88 e8 8b 2a 5a b7 17 b4 ef a9 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getCurrentValues.accessLevel,
        commands: [
            uplinkCommands.getCurrentValues.examples['response with neutral']
        ],
        lrc: 0xd5,
        crc: 0xa9ef,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getCurrentValues without neutral',
        hex: '0a 13 6f 9d d0 d1 90 94 af 47 48 c5 a1 ca 05 e6 29 5a d8 fa 47 ff df 8e d4 55 6a b4 84 aa 73 5a 04 13 52 ab cf e2 61 65 b0 7e 52 d3 7a 1b 73 34 6c f9 5c e7 7d 89 9c 6b 52 b8 76 01 d2 73 60 e8 c4 e8',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 6f 9d d0 d1 90 94 af 47 48 c5 a1 ca 05 e6 29 5a d8 fa 47 ff df 8e d4 55 6a b4 84 aa 73 5a 04 7d 33 52 ab cf e2 61 65 b0 7d 5e 52 d3 7a 1b 73 34 6c f9 5c e7 7d 5d 89 9c 6b 52 b8 76 01 d2 73 60 e8 c4 e8 c9 27 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getCurrentValues.accessLevel,
        commands: [
            uplinkCommands.getCurrentValues.examples['response without neutral']
        ],
        lrc: 0x08,
        crc: 0x27c9,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getDayDemand',
        hex: '0a 13 73 d6 f4 d9 79 57 bf 70 a7 fa e9 e5 5a c2 5f 00 6b 48 f6 84 b0 72 2d f3 68 13 5c 86 ec ee 5e f7 e6 6f 7a 9a a0 d1 92 d1 44 e5 1b 29 72 26 c5 4e 73 7a b7 a4 f7 cc e9 f4 f8 01 3c a5 4f 63 16 ff 92 cb b8 77 3a dd ee 66 4f 0d 2a 25 22 25 3d 36 d9 24 21 2b 8a d5 b6 d6 04 ee aa ee 2f 8a 57 e9',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 73 d6 f4 d9 79 57 bf 70 a7 fa e9 e5 5a c2 5f 00 6b 48 f6 84 b0 72 2d f3 68 7d 33 5c 86 ec ee 5e f7 e6 6f 7a 9a a0 d1 92 d1 44 e5 1b 29 72 26 c5 4e 73 7a b7 a4 f7 cc e9 f4 f8 01 3c a5 4f 63 16 ff 92 cb b8 77 3a dd ee 66 4f 0d 2a 25 22 25 3d 36 d9 24 21 2b 8a d5 b6 d6 04 ee aa ee 2f 8a 57 e9 ff 8b 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getDayDemand.accessLevel,
        commands: [
            uplinkCommands.getDayDemand.examples['default A+, R+, R- energies'],
            uplinkCommands.getDayDemand.examples['received A-, R+, R- energies by T1, T4 only']
        ],
        lrc: 0xdb,
        crc: 0x8bff,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getEnergy',
        hex: '0a 13 c1 c0 fc 0c c6 46 d4 1c 61 5e 1f 80 98 3d a3 f0 91 1e 7a 8f cd 2f f6 e5 cf 7d 78 fc d0 35 56 0c 16 bb d7 df 0e 2b dc 26 fc 8e 6b 59 c0 fc b3 fd 6f 43 26 0d 72 8d b6 7d bb 60 22 b4 14 cc c0 85',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 c1 c0 fc 0c c6 46 d4 1c 61 5e 1f 80 98 3d a3 f0 91 1e 7a 8f cd 2f f6 e5 cf 7d 5d 78 fc d0 35 56 0c 16 bb d7 df 0e 2b dc 26 fc 8e 6b 59 c0 fc b3 fd 6f 43 26 0d 72 8d b6 7d 5d bb 60 22 b4 14 cc c0 85 3b ac 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getEnergy.accessLevel,
        commands: [
            uplinkCommands.getEnergy.examples['simple response']
        ],
        lrc: 0x76,
        crc: 0xac3b,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getEnergyDayPrevious',
        hex: '0a 13 05 78 ce e7 4d d2 eb 76 a4 d7 9c 24 ba ca 21 c3 6b 48 f6 84 b0 72 2d f3 68 13 5c 86 ec ee 5e f7 e6 6f 7a 9a a0 d1 92 d1 44 e5 1b 29 72 26 c5 4e ff 70 21 00 c6 13 99 9a a7 a8 91 0f 6e bc ab ad 92 cb b8 77 3a dd ee 66 4f 0d 2a 25 22 25 3d 36 d9 24 21 2b 8a d5 b6 d6 04 ee aa ee 2f 8a 57 e9',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 05 78 ce e7 4d d2 eb 76 a4 d7 9c 24 ba ca 21 c3 6b 48 f6 84 b0 72 2d f3 68 7d 33 5c 86 ec ee 5e f7 e6 6f 7a 9a a0 d1 92 d1 44 e5 1b 29 72 26 c5 4e ff 70 21 00 c6 7d 33 99 9a a7 a8 91 0f 6e bc ab ad 92 cb b8 77 3a dd ee 66 4f 0d 2a 25 22 25 3d 36 d9 24 21 2b 8a d5 b6 d6 04 ee aa ee 2f 8a 57 e9 a5 ec 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getEnergyDayPrevious.accessLevel,
        commands: [
            uplinkCommands.getEnergyDayPrevious.examples['simple response'],
            uplinkCommands.getEnergyDayPrevious.examples['response with A-R+R- energy by T1, T4 only']
        ],
        lrc: 0xdb,
        crc: 0xeca5,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getExtendedCurrentValues',
        hex: '0a 13 d2 9b 82 27 38 1d 2a 4c 17 49 86 bd 02 22 3a 93 f3 34 2c 46 fa 17 ec 6e 1e 8d 60 93 a8 41 59 69 70 9f 95 0c c9 c4 77 83 5b 12 74 7f 7a 6a a2 f2',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 d2 9b 82 27 38 1d 2a 4c 17 49 86 bd 02 22 3a 93 f3 34 2c 46 fa 17 ec 6e 1e 8d 60 93 a8 41 59 69 70 9f 95 0c c9 c4 77 83 5b 12 74 7f 7a 6a a2 f2 b0 a5 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getExtendedCurrentValues.accessLevel,
        commands: [
            uplinkCommands.getExtendedCurrentValues.examples['simple response']
        ],
        lrc: 0x3b,
        crc: 0xa5b0,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getHalfHourDemand',
        hex: '0a 13 6a 23 e6 48 a9 0a 82 e1 8f 32 91 17 aa 1e db e5 d4 18 77 83 74 b0 d3 d8 1e 0d 74 13 f6 83 35 76 02 76 1f aa 1d a8 60 67 a9 ba c1 c0 79 e3 ae 8e 6d 79 9f 5f af 31 69 b7 70 06 4d 9e d2 03 4f 24 b8 b3 99 2d 06 87 ed 52 48 e8 af a8 32 31 d1 9f 6e 8e 3f cd 4e 1b bd 03 8e 78 48 18 02 f9 de 1d a0 00 6c 8d 10 44 ee 11 e0 e0 2c 17 79 fe 84 22 b9 a5 c1 c5 0c 41 c0 92 c6 63 76 9b 6d 66 9b b9 9b 45 49 d5 e1 5d 30 91 a4 8c dc ef cc 8c 8c b3 ec 45 0e 78 fc 25 3b 2d 2e 14 b6 4b f2 20 10 a7 3b f7 e1 06 5c 3e 8d 19 02 9a 93 d1 e1 9c 52 3c 7a 1c 24 46 f7 e9 c5 04 b6 ad 00 2c 92 93 8f 50 f6 6f bf 08 73 22 1b cb 0b 4a b5 08 ce ff 15 90 79 3b 0c cd 53 79 e6 36 55 7c e2 19 0f 4c fc 39',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 6a 23 e6 48 a9 0a 82 e1 8f 32 91 17 aa 1e db e5 d4 18 77 83 74 b0 d3 d8 1e 0d 74 7d 33 f6 83 35 76 02 76 1f aa 1d a8 60 67 a9 ba c1 c0 79 e3 ae 8e 6d 79 9f 5f af 31 69 b7 70 06 4d 9e d2 03 4f 24 b8 b3 99 2d 06 87 ed 52 48 e8 af a8 32 31 d1 9f 6e 8e 3f cd 4e 1b bd 03 8e 78 48 18 02 f9 de 1d a0 00 6c 8d 10 44 ee 7d 31 e0 e0 2c 17 79 fe 84 22 b9 a5 c1 c5 0c 41 c0 92 c6 63 76 9b 6d 66 9b b9 9b 45 49 d5 e1 5d 30 91 a4 8c dc ef cc 8c 8c b3 ec 45 0e 78 fc 25 3b 2d 2e 14 b6 4b f2 20 10 a7 3b f7 e1 06 5c 3e 8d 19 02 9a 93 d1 e1 9c 52 3c 7a 1c 24 46 f7 e9 c5 04 b6 ad 00 2c 92 93 8f 50 f6 6f bf 08 73 22 1b cb 0b 4a b5 08 ce ff 15 90 79 3b 0c cd 53 79 e6 36 55 7c e2 19 0f 4c fc 39 da a6 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getHalfHourDemand.accessLevel,
        commands: [
            uplinkCommands.getHalfHourDemand.examples['simple response'],
            uplinkCommands.getHalfHourDemand.examples['response for day when DST start/end']
        ],
        lrc: 0x1e,
        crc: 0xa6da,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getMonthDemand',
        hex: '0a 13 27 36 75 e0 8c 01 09 7f 12 c1 a1 eb e4 57 2e 85 ac 69 42 3d a4 ed 4c 72 ed 43 08 f2 c3 ea d2 7a 2f ef 5d 30 ad 30 ba 0d 37 ad 1d 4a e1 59 bf 08 cc 54 97 58 84 d8 65 0a d3 43 94 67 5e ed f0 94',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 27 36 75 e0 8c 01 09 7f 12 c1 a1 eb e4 57 2e 85 ac 69 42 3d a4 ed 4c 72 ed 43 08 f2 c3 ea d2 7a 2f ef 5d 30 ad 30 ba 0d 37 ad 1d 4a e1 59 bf 08 cc 54 97 58 84 d8 65 0a d3 43 94 67 5e ed f0 94 15 06 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getMonthDemand.accessLevel,
        commands: [
            uplinkCommands.getMonthDemand.examples['response energy for 2024.03']
        ],
        lrc: 0x77,
        crc: 0x0615,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getOperatorParameters',
        hex: '0a 13 bf 75 d5 5d 05 b1 3c 7a 01 f8 4d 3c 76 3c 4f a4 22 0c 2e 12 c7 73 f8 23 b3 51 c2 f7 7d a9 56 76 3b 2c de 60 5c e8 90 a3 e4 ce e1 76 f8 49 52 40 74 61 2e da 5c 95 90 16 92 ec 4e 4e 35 2e 3a 96 6c 61 c4 1f bf 6f b0 f2 97 65 46 f8 45 e6 2d 4a 18 46 72 bc 8d 76 03 9d bb 71 84 81 af 7c 7c 6e ab 48 65 47 bb c2 85 20 67 35 e6 e8 c1 7d 35 b6',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 bf 75 d5 5d 05 b1 3c 7a 01 f8 4d 3c 76 3c 4f a4 22 0c 2e 12 c7 73 f8 23 b3 51 c2 f7 7d 5d a9 56 76 3b 2c de 60 5c e8 90 a3 e4 ce e1 76 f8 49 52 40 74 61 2e da 5c 95 90 16 92 ec 4e 4e 35 2e 3a 96 6c 61 c4 1f bf 6f b0 f2 97 65 46 f8 45 e6 2d 4a 18 46 72 bc 8d 76 03 9d bb 71 84 81 af 7c 7c 6e ab 48 65 47 bb c2 85 20 67 35 e6 e8 c1 7d 5d 35 b6 23 8b 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getOperatorParameters.accessLevel,
        commands: [
            uplinkCommands.getOperatorParameters.examples['get default operator parameters response']
        ],
        lrc: 0x3c,
        crc: 0x8b23,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getOperatorParametersExtended',
        hex: '0a 13 23 47 e6 9f 48 af 43 94 a7 49 ba 8d 4c 81 1b d3',
        frameHex: '7e 51 aa aa ff ff 0a 7d 33 23 47 e6 9f 48 af 43 94 a7 49 ba 8d 4c 81 1b d3 d8 10 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getOperatorParametersExtended.accessLevel,
        commands: [
            uplinkCommands.getOperatorParametersExtended.examples['simple response']
        ],
        lrc: 0x74,
        crc: 0x10d8,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getQuality',
        hex: '01 13 2e fc 43 15 c6 ee eb c5 32 d8 20 0a 00 ac f2 74 de 5d ad 44 37 f6 d8 03 53 17 ee d2 ef 9f a0 f0',
        frameHex: '7e 51 ff fe ff fe 01 7d 33 2e fc 43 15 c6 ee eb c5 32 d8 20 0a 00 ac f2 74 de 5d ad 44 37 f6 d8 03 53 17 ee d2 ef 9f a0 f0 96 77 7e',
        messageId: 1,
        accessLevel: uplinkCommands.getQuality.accessLevel,
        commands: [
            uplinkCommands.getQuality.examples['response for 2026.01']
        ],
        lrc: 0xf4,
        crc: 0x7796,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xfffe,
        destination: 0xfffe
    },
    {
        name: 'setOperatorParametersExtended',
        hex: '0a 12 07 c9 cc 32 94 4c 2a 43 61 2c 00 d1 a6 58 26 b4',
        frameHex: '7e 51 aa aa ff ff 0a 12 07 c9 cc 32 94 4c 2a 43 61 2c 00 d1 a6 58 26 b4 1e 07 7e',
        messageId: 10,
        accessLevel: uplinkCommands.setOperatorParametersExtended.accessLevel,
        commands: [
            uplinkCommands.setOperatorParametersExtended.examples['simple response']
        ],
        lrc: 0x07,
        crc: 0x071e,
        frameType: frameTypes.DATA_RESPONSE,
        source: 0xffff,
        destination: 0xaaaa
    },
    {
        name: 'getPushEvents in a DATA_EVENT frame',
        hex: '0a 13 d9 d5 43 b1 e8 9a 36 2a b8 22 66 7e 74 77 0a af 33 66 a1 01 64 ca 45 2b 8a 02 2f 64 10 a1 26 3c 95 5d ee 8d 48 98 60 f1 f2 17 ec f7 a7 95 c7 05',
        frameHex: '7e 5e aa aa ff ff 0a 7d 33 d9 d5 43 b1 e8 9a 36 2a b8 22 66 7d 5e 74 77 0a af 33 66 a1 01 64 ca 45 2b 8a 02 2f 64 10 a1 26 3c 95 5d ee 8d 48 98 60 f1 f2 17 ec f7 a7 95 c7 05 5f 3b 7e',
        messageId: 10,
        accessLevel: uplinkCommands.getPushEvents.accessLevel,
        commands: [
            uplinkCommands.getPushEvents.examples['missing reading followed by all phases on']
        ],
        lrc: 0x26,
        crc: 0x3b5f,
        frameType: frameTypes.DATA_EVENT,
        source: 0xffff,
        destination: 0xaaaa
    }
];


// strip some fields to simplify tests matching
[...downlinkMessages, ...uplinkMessages].forEach(({commands}) => {
    commands.forEach(item => {
        delete item.maxSize;
        delete item.accessLevel;
    });
});


describe('downlink messages', () => {
    downlinkMessages.forEach(messageData => {
        test(messageData.name, () => {
            checkMessage(message.downlink, messageData);
        });
    });
});

describe('uplink messages', () => {
    uplinkMessages.forEach(messageData => {
        test(messageData.name, () => {
            checkMessage(message.uplink, messageData);
        });
    });
});
