import { Timestamp } from 'firebase-admin/firestore';

import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { proposalsDb } from '../../../proposals/db/proposals';
import { FUNDING_ALLOCATION_STATUS } from '../../../shared/enums/FUNDING_ALLOCATION_STATUS';
import { createPayoutLog } from '../../../payoutLogs/business'
import { deletePayoutDocs } from '../../business/payme/payOut/deletePayoutDocs';

interface ITrusteeDecision { approved: boolean, proposalId: string, rejectionReason?: string }

export const trusteeDecisionPayoutDocs = async ({ approved, proposalId, rejectionReason = "Bad documents." }: ITrusteeDecision) => {

    if (approved) {
        const proposal = await proposalsDb.update(
            proposalId,
            {
                data: {
                    tracker: {
                        status: FUNDING_ALLOCATION_STATUS.PENDING_SELLER_APPROVAL,
                        trusteeApprovedAt: Timestamp.now()
                    }
                }
            })

        await createEvent({
            objectId: proposalId,
            type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED
        });

        createPayoutLog({ proposalId, description: 'Trustees decision: Approved.', data: { proposal, approved, proposalId, rejectionReason } })

        return;

    } else {
        createPayoutLog({ proposalId, description: 'Trustees decision: Not Approved.', data: { approved, proposalId, rejectionReason } })
    }

    logger.notice("Trustees rejected payout docs for proposal! deleting the docs...", { proposalId });

    await deletePayoutDocs(proposalId, rejectionReason)

    await createEvent({
        objectId: proposalId,
        type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED
    });
};
