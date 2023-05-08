import { ArgumentError, NotFoundError } from '../../../util/errors';
import { ChatChannel } from '../../../shared/interfaces/chat/ChatChannel';
import { ChatChannelCollection } from './ChatChannelCollection';


async function get(chatChannelId: string, throws: true): Promise<ChatChannel | never>;
async function get(chatChannelId: string, throws: false): Promise<ChatChannel | undefined>;
async function get(chatChannelId: string, throws: boolean) {
    if (!chatChannelId) throw new ArgumentError('chatChannelId', chatChannelId);

    const chatChannel = await ChatChannelCollection
        .doc(chatChannelId)
        .get();

    if (throws === true) {
        if (chatChannel.exists) return chatChannel.data() as ChatChannel
        else throw new NotFoundError(chatChannelId, 'chatChannel');
    };

    return chatChannel?.data();
}
export { get };
