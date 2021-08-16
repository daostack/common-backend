import { prisma } from '@toolkits';
import { CommonMemberRole } from '@prisma/client';
import { logger } from '@logger';

export const canChangeProposalVisibility = async (
    proposalId: string,
    userId: string
): Promise<boolean> => {
    const proposalWithIds = await prisma.proposal
        .findUnique({
            where: {
                id: proposalId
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
              commonId: proposalWithIds?.commonId
            }
        });

    const IS_UPDATING_BY_OWNER = proposalWithIds?.userId === userId;
    const IS_UPDATING_BY_MODERATOR = membership && membership.roles.includes(CommonMemberRole.Moderator);

    if (IS_UPDATING_BY_OWNER || IS_UPDATING_BY_MODERATOR) {
        const UPDATING_BY_ROLE = IS_UPDATING_BY_OWNER
                                ? 'proposal\'s owner'
                                : 'moderator';

        logger.debug(`The proposal's visibility is updating by ${UPDATING_BY_ROLE}. `, { userId });

        return true;
    }

    return false;
}; 