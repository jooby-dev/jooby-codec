/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import {TAccessLevel, TBytes, TUint8} from '../types.js';
import {TMessage, IMessage} from './types.js';
import {TCommand} from '../utils/command.js';
import * as errorDataFrameResponse from '../commands/uplink/errorDataFrameResponse.js';
import {aes} from '../utils/crypto.js';
import * as accessLevels from '../constants/accessLevels.js';
import calculateLrc from '../../utils/calculateLrc.js';
import readErrorDataFrameResponse from './readErrorDataFrameResponse.js';


// to serialize IMessage to bytes
export interface IToBytesOptions {
    messageId?: number,
    accessLevel?: number,
    aesKey?: TBytes
}

// to build IMessage from bytes
export interface IFromBytesOptions {
    aesKey?: TBytes,
    readOnlyKey?: TBytes
    readWriteKey?: TBytes
    rootKey?: TBytes
}

// bitmask to extract/apply access level
const ACCESS_LEVEL_MASK = 0x03;

const accessLevelWeight = {
    [accessLevels.UNENCRYPTED]: 0,
    [accessLevels.READ_ONLY]: 1,
    [accessLevels.READ_WRITE]: 2,
    [accessLevels.ROOT]: 3
};

const getCommandsAccessLevel = ( commands: Array<TCommand> ) => {
    let maxAccessLevel = accessLevels.READ_ONLY;

    commands.forEach(command => {
        let accessLevel: number;

        if ( 'accessLevel' in command ) {
            accessLevel = command.accessLevel;
        }

        if ( 'command' in command ) {
            accessLevel = command.command.accessLevel;
        }

        if ( accessLevelWeight[accessLevel] > accessLevelWeight[maxAccessLevel] ) {
            maxAccessLevel = accessLevel;
        }
    });

    return maxAccessLevel;
};


const MESSAGE_HEADER_SIZE = 2;
const BLOCK_SIZE = 16;

// should be places at the end of all command bodies
const COMMANDS_END_MARK = [0];

const COMMAND_HEADER_SIZE = 2;

const keyByAccessLevel = {
    [accessLevels.READ_ONLY]: 'readOnlyKey',
    [accessLevels.READ_WRITE]: 'readWriteKey',
    [accessLevels.ROOT]: 'rootKey'
};

export const getAesKey = (accessLevel: TAccessLevel, config: IFromBytesOptions = {}): TBytes => {
    const key = keyByAccessLevel[accessLevel];

    return config[key] ?? config.aesKey;
};

export type TMessageFromBytes = (
    accessLevel: TAccessLevel,
    messageId: TUint8,
    bytes?: TBytes,
    config?: IFromBytesOptions
) => TMessage;

export const getMessageFromBytes = ( fromBytesMap, nameMap ): TMessageFromBytes => (
    accessLevel: TAccessLevel,
    messageId: TUint8,
    bytes: TBytes = [],
    config: IFromBytesOptions = {}
): TMessage => {
    const commands: Array<TCommand> = [];
    const message: IMessage = {
        messageId,
        accessLevel,
        commands,
        bytes,
        lrc: {received: undefined, calculated: 0}
    };
    const aesKey = getAesKey(accessLevel, config);
    let messageBody = bytes;
    let error;

    if ( aesKey && accessLevel !== accessLevels.UNENCRYPTED ) {
        messageBody = [...aes.decrypt(aesKey, messageBody)];
    }

    // take from the end
    const receivedLrc = messageBody[messageBody.length - 1];

    // remove lrc from message
    messageBody = messageBody.slice(0, -1);
    const calculatedLrc = calculateLrc(messageBody);

    if ( accessLevel !== accessLevels.UNENCRYPTED || receivedLrc !== 0 ) {
        if ( receivedLrc !== calculatedLrc ) {
            error = 'Mismatch LRC.';
        }
    }

    const accessLevel2 = messageBody[0] & ACCESS_LEVEL_MASK;
    const commandsData = messageBody.slice(1);

    if ( accessLevel !== accessLevel2 ) {
        error = 'Mismatch access levels.';
    }

    let position = 0;

    do {
        const commandId = commandsData[position];
        const commandBodySize = commandsData[position + 1];
        const commandSize = COMMAND_HEADER_SIZE + commandBodySize;
        const commandBody = commandsData.slice(
            position + COMMAND_HEADER_SIZE,
            position + commandSize
        );
        const command: TCommand = {
            id: commandId,
            name: nameMap[commandId],
            headerSize: COMMAND_HEADER_SIZE,
            bytes: commandsData.slice(position, position + commandSize)
        };

        // invalid command or padding zeros after decryption
        if ( !commandId ) {
            break;
        }

        try {
            if ( !fromBytesMap[commandId] ) {
                throw new Error(`Unsupported command id: ${commandId}!`);
            }

            command.parameters = fromBytesMap[commandId](commandBody, config);
            commands.push(command);
        } catch ( exception ) {
            commands.push({
                command,
                error: exception.message
            });
        }

        position += commandSize;
    } while ( position <= commandsData.length );

    message.lrc.calculated = calculatedLrc;
    message.lrc.received = receivedLrc;

    if ( error ) {
        return {
            message,
            error
        };
    }

    return message;
};

export const getFromBytes = ( messageFromBytes: TMessageFromBytes ) => ( bytes: TBytes = [], config: IFromBytesOptions = {} ): TMessage => {
    const [messageId, maskedAccessLevel] = bytes;
    const accessLevel = maskedAccessLevel & ACCESS_LEVEL_MASK;
    const errorDataFrameMessage = readErrorDataFrameResponse(accessLevel, bytes);

    if ( errorDataFrameMessage ) {
        return errorDataFrameMessage;
    }

    const messageBody = bytes.slice(MESSAGE_HEADER_SIZE);

    return messageFromBytes(accessLevel, messageId, messageBody, config);
};

export type TBytesFromMessage = (
    commands: Array<TCommand>,
    options: IToBytesOptions
) => TBytes;

export const getBytesFromMessage = ( toBytesMap ): TBytesFromMessage => (
    commands: Array<TCommand>,
    {
        accessLevel = getCommandsAccessLevel(commands),
        aesKey
    }: IToBytesOptions
): TBytes => {
    const commandBytes: TBytes = [];

    commands.forEach(command => {
        let bytes: TBytes;

        // valid command
        if ( 'id' in command ) {
            bytes = toBytesMap[command.id](command.parameters || {});
        } else if ( 'command' in command ) {
            // invalid command: preserve the original wire bytes
            bytes = command.command.bytes;
        } else {
            throw new Error('wrong command format');
        }

        bytes.forEach(byte => commandBytes.push(byte));
    });

    const maskedAccessLevel = accessLevel | 0x10;

    const isItErrorDataFrameOnly = (
        commands.length === 1
        && 'id' in commands[0]
        && commands[0].id === errorDataFrameResponse.id
    );

    if ( isItErrorDataFrameOnly ) {
        return commandBytes;
    }

    // accessLevel + all commands (can be encrypted) + 0 as commands end mark
    let body = [].concat(maskedAccessLevel, commandBytes, COMMANDS_END_MARK);

    if ( accessLevel !== accessLevels.UNENCRYPTED ) {
        // Include the LRC byte that will be appended after padding.
        while ( (body.length + 1) % BLOCK_SIZE !== 0 ) {
            body.push(0);
        }
    }

    body = body.concat(calculateLrc(body));

    if ( aesKey && accessLevel !== accessLevels.UNENCRYPTED ) {
        body = [...aes.encrypt(aesKey, body)];
    }

    return body;
};

export const getToBytes = ( bytesFromMessage: TBytesFromMessage ): TBytesFromMessage => (
    commands: Array<TCommand>,
    {
        messageId = 1,
        accessLevel = getCommandsAccessLevel(commands),
        aesKey
    }: IToBytesOptions
): TBytes => {
    const maskedAccessLevel = accessLevel | 0x10;

    // always unencrypted header
    const header = [messageId, maskedAccessLevel];
    const body = bytesFromMessage(commands, {messageId, accessLevel, aesKey});

    return header.concat(body);
};


// TODO: add implementation
//export const getToMessage = toBytesMap => ( commands: Array<TCommand> ) => {};
