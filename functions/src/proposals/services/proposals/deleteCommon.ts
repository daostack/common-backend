import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db/proposals';
import { ProposalsCollection } from '../../db/proposals/ProposalsCollection';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { DeleteCommonArgs } from '../../../shared/schemas/governance/deleteCommon';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { PROPOSALS, PROPOSAL_STATE } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { DeleteCommon } from '../../../shared/interfaces/governance/proposals/DeleteCommon';
import { CommonError } from '../../../util/errors';
import { commonsDb } from '../../../commons/db/common';
import { genericWhere } from '../../../util/dbutils/genericWhere';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const deleteCommon = async (payload: DeleteCommonArgs, manager: TransactionManager) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links,
        circleVisibility,
     } = payload;


    const governance = await governanceDb.get({ commonId }, true, manager)

    const common = await commonsDb.get(commonId, true, manager)

    if (common.balance.amount > 1) throw new CommonError("Cannot delete common with positive balance", { payload, balance: common.balance })

    const activeProposals = await genericWhere(ProposalsCollection,
        {
            data: { args: { commonId } },
            state: [PROPOSAL_STATE.DISCUSSION, PROPOSAL_STATE.VOTING]
        },
        {
            transaction: manager.transaction
        })

    if (activeProposals.length) throw new CommonError("Cannot delete common with active proposals", { payload })

    if (governance?.proposals?.DELETE_COMMON) {
        const { proposals: { DELETE_COMMON: { global, local, limitations } } } = governance;
        const deleteCommon = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    title,
                    description,
                    images,
                    files,
                    links,
                    circleVisibility,
                },
            },
            local,
            limitations,
            global,
            type: PROPOSALS.DELETE_COMMON
        }, manager) as DeleteCommon;

        await createEvent({
            userId: proposerId,
            objectId: deleteCommon.id,
            type: EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED,
        }, manager);

        await createCommonFeedObject(EVENT_TYPES.DELETE_COMMON_PROPOSAL_CREATED, deleteCommon.id, manager)

        return deleteCommon;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
