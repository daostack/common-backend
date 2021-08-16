import { prisma } from '@toolkits';
import { CommonMemberRole } from '@prisma/client';
import { logger } from '@logger';

export const canChangeDiscussionMessageVisibility = async (
    discussionMessageId: string,
    userId: string
): Promise<boolean> => {
    const discussionOwnerWithId = await prisma.discussionMessage
        .findUnique({
            where: {
                id: discussionMessageId
            },
        })
        .discussion({
            select: {
                userId: true
            }
        });

    const commonWithId = await prisma.discussionMessage
        .findUnique({
          where: {
            id: discussionMessageId
          }
        })
        .discussion()
        .common({
          select: {
            id: true
          }
    });

    const membership = await prisma.commonMember
        .findFirst({
            where: {
              userId,
              commonId: commonWithId?.id 
            }
        });

    const IS_UPDATING_BY_OWNER = discussionOwnerWithId?.userId === userId;
    const IS_UPDATING_BY_MODERATOR = membership && membership.roles.includes(CommonMemberRole.Moderator);

    if (IS_UPDATING_BY_OWNER || IS_UPDATING_BY_MODERATOR) {
        const UPDATING_BY_ROLE = IS_UPDATING_BY_OWNER
                                ? 'discussion\'s owner'
                                : 'moderator';

        logger.debug(`The discussion message's visibility is updating by ${UPDATING_BY_ROLE}. `, { userId });

        return true;
    }

    return false;
};