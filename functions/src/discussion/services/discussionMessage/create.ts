
import { discussionMessageDb } from '../../db';
import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { userDb } from '../../../users/db';
import { CreateDiscussionMessage } from '../../../shared/schemas/createDiscussionMessage';


export const createDiscussionMessageService = async (payload: CreateDiscussionMessage) => {

    const user = await userDb.get(payload.ownerId, true);

    const discussionMessage = await discussionMessageDb.addDiscussionMessage({
        text: payload.text,
        ownerId: payload.ownerId,
        commonId: payload.commonId,
        discussionId: payload.discussionId,
        images: payload.images,
        parentId: payload.parentId,
        tags: payload.tags,
        ownerAvatar: user.photoURL,
        ownerName: `${user.firstName} ${user.lastName}`,
    })

    await createEvent({
        userId: discussionMessage.ownerId,
        type: EVENT_TYPES.MESSAGE_CREATED
    });

    return discussionMessage;
};
