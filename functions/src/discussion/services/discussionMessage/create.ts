
import { discussionMessageDb } from '../../db';
import { userDb } from '../../../users/db';
import { CreateDiscussionMessage } from '../../../shared/schemas/createDiscussionMessage';
import { isCommonMember } from '../../../commons/business';


export const createDiscussionMessageService = async (payload: CreateDiscussionMessage) => {

    const user = await userDb.get(payload.ownerId, true);

    await Promise.all(payload.mentions.map(async uid => isCommonMember(payload.commonId, uid, true)))

    const discussionMessage = await discussionMessageDb.addDiscussionMessage({
        text: payload.text ?? '',
        ownerId: payload.ownerId,
        commonId: payload.commonId,
        discussionId: payload.discussionId,
        images: payload.images,
        parentId: payload.parentId,
        tags: payload.tags,
        ownerAvatar: user.photoURL,
        ownerName: `${user.firstName} ${user.lastName}`,
        mentions: payload.mentions,
        files: payload.files,
    })

    return discussionMessage;
};
