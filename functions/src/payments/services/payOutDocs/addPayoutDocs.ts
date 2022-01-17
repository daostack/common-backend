import { AddPayoutDocs } from '../../../shared/types/AddPayoutDocs';
import { proposalDb } from '../../../proposals/database';
import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';

export const addPayoutDocs = async (payload: AddPayoutDocs) => {
    const proposalDoc = {
        id: payload.proposalID,
        payoutDocs: payload.payoutDocs,
        payoutDocsComment: payload.payoutDocsComment,
        payoutDocsRejectionReason: ''
    };

    const updatedDoc = await proposalDb.update(proposalDoc);

    await createEvent({
        objectId: payload.proposalID,
        type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED
    });

    return updatedDoc
};
