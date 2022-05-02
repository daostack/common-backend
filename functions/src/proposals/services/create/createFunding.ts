import { isCommonMember } from '../../../commons/business';
import { commonsDb } from '../../../commons/db';
import { STATUS_CODES } from '../../../shared/enums/STATUS_CODES';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { createEvent } from '../../../util/db/eventDbService';
import { CommonError } from '../../../util/errors';
import { proposalsDb } from '../../db';
import { FundsAllocation, FundsAllocationArgs } from '../../../shared/interfaces/governance/proposals/FundsAllocation';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { governanceDb } from '../../../governance/db';

export const createFundingProposal = async (payload: FundsAllocationArgs): Promise<FundsAllocation> => {
    const {
        commonId,
        proposerId,
        amount,
        title,
        description,
        images,
        files
    } = payload;

    // Acquire the necessary data
    const common = await commonsDb.get(commonId);

    const { proposals: { FUNDS_ALLOCATION: { global, limitations, local } } } = await governanceDb.get({ commonId })

    // Check if user is member of the common
    if (!isCommonMember(commonId, proposerId))
        throw new CommonError(
            'User tried to create funding request in common, that he is not part of',
            {
                statusCode: STATUS_CODES.Forbidden,
                userMessage: 'You can only create funding requests in commons, that you are part of',
                commonId: common.id,
                userId: proposerId,
            }
        );

    // Create the funding proposal
    const fundingAllocation = await proposalsDb.add({
        data: {
            args: {
                commonId,
                proposerId,
                amount,
                title,
                description,
                images,
                files
            },
            legal: {
                payoutDocs: [],
                payoutDocsUserComment: null,
                totalInvoicesAmount: null,
                payoutDocsRejectionReason: null
            },
            tracker: {
                status: FUNDING_ALLOCATION_STATUS.PENDING_PROPOSAL_APPROVAL,
                invoicesNotUploadedNotificationsCounter: 0,
                trusteeApprovedAt: null,
                withdrawnAt: null
            },
        },
        type: PROPOSALS.FUNDS_ALLOCATION,
        global,
        local,
        limitations
    }) as FundsAllocation;

    await createEvent({
        userId: proposerId,
        objectId: fundingAllocation.id,
        type: EVENT_TYPES.FUNDING_REQUEST_CREATED,
    });

    return fundingAllocation;
};
