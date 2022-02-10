import {
    getUserFullName,
    sortByCommonNames,
} from '../helpers';

import { commonDb } from '../../common/database';
import { proposalDb } from '../../proposals/database';
import { userDb } from '../../users/database';
import { discussionDb } from '../../discussion/database';

export const getCommonsSummaries = async () => {
    const commons = await commonDb.getMany(
        {
            active: true,
        }
    );

    if(!commons || !commons.length) return null;

    const getCommonMembersList = async (userIds: Array<string>) =>
        (await Promise.all(userIds.map(
            async userId => {
                const user = await userDb.get(userId);

                if(!user) return;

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
                    const commonProposals = await proposalDb.getMany(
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
                            common.members.map(member => member.userId)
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
                            total_members_amount: common.members.length,
                            total_discussions_amount: commonDiscussions.length,
                            members: commonMembers,
                        }
                    );
                } catch(err){
                    logger.error('[getReportByType getCommonsSummaries] Smth went wrong: ', err);
                    return null;
                }
            }
        )
    )).sort(sortByCommonNames);
};
