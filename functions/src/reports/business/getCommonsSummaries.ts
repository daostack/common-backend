import { getUserFullName } from '../utils/getUserFullName';
import { sortByCommonNames } from '../utils/sortByCommonNames';

import { userDb } from '../../users/db';
import { discussionDb } from '../../discussion/db';
import { genericWhere } from '../../util/dbutils/genericWhere';
import { CommonsCollection } from '../../commons/db/common/CommonsCollection';
import { COMMON_STATE } from '../../shared/enums/COMMON_STATE';
import { CommonMembersSubcollection } from '../../commons/db/commonMembers/CommonMembersSubcollection';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { PROPOSAL_STATE } from '../../shared/enums/governance/PROPOSALS';
import { CommonError } from '../../util/errors';

const getCommonMembersList = async (userIds: Array<string>) =>
(await Promise.all(userIds.map(
    async userId => {
        const user = await userDb.get(userId, true);

        return ({
            id: user.uid,
            userName: getUserFullName(user),
            email: user.email,
        });
    }
)));

export const getCommonsSummaries = async () => {
    const commons = await genericWhere(CommonsCollection, { state: COMMON_STATE.ACTIVE })

    return (await Promise.all(
        commons.map(
            async common => {
                try {
                    const commonProposals = await genericWhere(ProposalsCollection, { data: { args: { commonId: common.id } } });

                    const commonDiscussions = await discussionDb.getDiscussions({ commonId: common.id });

                    const commonMembersRefs = (await CommonMembersSubcollection(common.id).get()).docs

                    const commonMembersJSON = JSON.stringify(await getCommonMembersList(commonMembersRefs.map(member => member.data().userId)));

                    return (
                        {
                            id: common.id,
                            common_name: common.name,
                            balance: common.balance,
                            pending_balance: common.reservedBalance,
                            open_proposals_amount: commonProposals
                                .filter(proposal =>
                                    proposal.state === PROPOSAL_STATE.DISCUSSION ||
                                    proposal.state === PROPOSAL_STATE.VOTING ||
                                    proposal.state === PROPOSAL_STATE.PASSED
                                ).length,
                            total_proposals_amount: commonProposals.length,
                            total_members_amount: commonMembersRefs.length,
                            total_discussions_amount: commonDiscussions.length,
                            members: commonMembersJSON,
                        }
                    );
                } catch (err) {
                    logger.error('[getReportByType getCommonsSummaries]', { err, common });
                    throw new CommonError("An error occured generating reports")
                }
            }
        )
    )).sort(sortByCommonNames);
};
