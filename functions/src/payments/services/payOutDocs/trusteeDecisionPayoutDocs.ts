import admin from 'firebase-admin';

import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { proposalsDb } from '../../../proposals/db';
import { FUNDING_PROCESS_STAGE } from '../../../shared/enums/FUNDING_PROCESS_STAGE';
import { createPayoutLog } from '../../../payoutLogs/business'

interface ITrusteeDecision { approved: boolean, proposalId: string, rejectionReason?: string }

export const trusteeDecisionPayoutDocs = async ({ approved, proposalId, rejectionReason = "Bad documents." }: ITrusteeDecision) => {

    // payoutlog

    if (approved) {
        let proposal = await proposalsDb.update({
            id: proposalId,
            fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_SELLER_APPROVAL,
            trusteeApprovedAt: admin.firestore.Timestamp.now(),
        })

        await createEvent({
            objectId: proposalId,
            type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED
        });

        createPayoutLog( { proposalId, description: 'Trustees decision: Approved.', data: { proposal } } )

        return;

    } else {

        createPayoutLog( { proposalId, description: 'Trustees decision: Not Approved.' } )

    }

    logger.notice("Trustees rejected payout docs for proposal! deleting the docs...", { proposalId });

    await proposalsDb.update({
        id: proposalId,
        fundingProcessStage: FUNDING_PROCESS_STAGE.PENDING_INVOICE_UPLOAD,
        payoutDocs: [],
        payoutDocsComment: '',
        payoutDocsRejectionReason: rejectionReason
    });

    await createEvent({
        objectId: proposalId,
        type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED
    });
};
