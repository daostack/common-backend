import {
    getUserFullName,
    sortByCommonNames,
} from '../helpers';

import { commonsDb } from '../../commons/db';
import { proposalsDb } from '../../proposals/db';
import { userDb } from '../../users/db';
import { discussionDb } from '../../discussion/database';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';

export const getCommonsSummaries = async () => {
    const commons = await commonsDb.getMany(
        {
            state: COMMON_STATE.ACTIVE,
        }
    );

    if (!commons || !commons.length) return null;

    const getCommonMembersList = async (userIds: Array<string>) =>
    (await Promise.all(userIds.map(
        async userId => {
            const user = await userDb.get(userId);

            if (!user) return;

            return ({
                id: user.uid,
                userName: getUserFullName(user),
                email: user.email,
            });
        }
    )));

    return (await Promise.all(
        commons.map(
            async common => {
                try {
                    const commonProposals = await proposalsDb.getMany(
                        {
                            commonId: common.id,
                        }
                    );

                    const commonDiscussions = await discussionDb.getDiscussions(
                        {
                            commonId: common.id
                        }
                    );

                    const commonMembers = JSON.stringify(
                        await getCommonMembersList(
                            (await common.members.get()).docs.map(doc => doc.id)
                        )
                    );

                    return (
                        {
                            id: common.id,
                            common_name: common.name,
                            balance: common.balance,
                            pending_balance: common.reservedBalance,
                            open_proposals_amount: commonProposals
                                .filter(proposal => proposal.state === 'countdown')
                                .length,
                            total_proposals_amount: commonProposals.length,
                            total_members_amount: common.members || (await common.members.get()).docs.length,
                            total_discussions_amount: commonDiscussions.length,
                            members: commonMembers,
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getCommonsSummaries]', err);
                    return null;
                }
            }
        )
    )).sort(sortByCommonNames);
};
