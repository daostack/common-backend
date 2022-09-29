import { discussionMessageCollection } from '.';
import { DiscussionMessage } from '../../../shared/interfaces/discussions/DiscussionMessage';
import { ArgumentError } from '../../../util/errors';
import { NotFoundError } from '../../../util/errors';


async function getDiscussionMessage(discussionMessageId: string, throws: true): Promise<DiscussionMessage | never>;
async function getDiscussionMessage(discussionMessageId: string, throws: false): Promise<DiscussionMessage | undefined>;
async function getDiscussionMessage(discussionMessageId: string, throws: boolean) {
    if (!discussionMessageId) throw new ArgumentError('discussionMessageId', discussionMessageId);

    const discussionMessage = await discussionMessageCollection
        .doc(discussionMessageId)
        .get();

    if (throws === true) {
        if (discussionMessage.exists) return discussionMessage.data() as DiscussionMessage
        else throw new NotFoundError(discussionMessageId, 'discussionMessage');
    };

    return discussionMessage?.data();
}

export { getDiscussionMessage };

