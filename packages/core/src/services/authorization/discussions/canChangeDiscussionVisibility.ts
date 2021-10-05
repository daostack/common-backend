import { prisma } from '@toolkits';
import { CommonMemberRole } from '@prisma/client';
import { logger } from '@logger';

export const canChangeDiscussionVisibility = async (
    discussionId: string,
    userId: string
): Promise<boolean> => {
    const discussionWithIds = await prisma.discussion
        .findUnique({
            where: {
                id: discussionId
            },
            select: {
                userId: true,
                commonId: true
            }
        });

    const membership = await prisma.commonMember
        .findFirst({
            where: {
              userId,
              commonId: discussionWithIds?.commonId
            }
        });

    const IS_UPDATING_BY_OWNER = discussionWithIds?.userId === userId;
    const IS_UPDATING_BY_MODERATOR = membership && membership.roles.includes(CommonMemberRole.Moderator);

    if (IS_UPDATING_BY_OWNER || IS_UPDATING_BY_MODERATOR) {
        const UPDATING_BY_ROLE = IS_UPDATING_BY_OWNER
                                ? 'discussion\'s owner'
                                : 'moderator';

        logger.debug(`The discussion's visibility is updating by ${UPDATING_BY_ROLE}. `, { userId });

        return true;
    }

    return false;
};
