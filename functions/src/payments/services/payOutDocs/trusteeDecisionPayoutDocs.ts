import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';

interface ITrusteeDecision { approved: boolean, proposalId: string, declineReason?: string }

export const trusteeDecisionPayoutDocs = async ({ approved, proposalId, declineReason }: ITrusteeDecision) => {

    if (approved) {
        await createEvent({
            objectId: proposalId,
            type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_APPROVED
        });
        return;
    }

    await createEvent({
        objectId: proposalId,
        type: EVENT_TYPES.FUNDING_REQUEST_TRUSTEE_REJECTED
    });
};
