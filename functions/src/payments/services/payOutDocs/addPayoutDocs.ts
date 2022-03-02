import { AddPayoutDocs } from '../../../shared/types/AddPayoutDocs';
import { proposalDb } from '../../../proposals/database';
import { createEvent } from '../../../util/db/eventDbService';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { ArgumentError } from '../../../util/errors';

export const addPayoutDocs = async (payload: AddPayoutDocs) => {
    const actualAmountFromInvoices = payload.payoutDocs.reduce((prev, curr) => prev + curr.amount, 0);

    const proposalDoc = {
        id: payload.proposalID,
        payoutDocs: payload.payoutDocs,
        payoutDocsComment: payload.payoutDocsComment,
        payoutDocsRejectionReason: '',
        actualAmountFromInvoices
    };

    const { fundingRequest: { amount } } = await proposalDb.getFundingRequest(payload.proposalID)

    if (actualAmountFromInvoices > amount) throw new ArgumentError("Cant have a higher actual amount from invoices from the initial amount in the proposal");

    const updatedDoc = await proposalDb.update(proposalDoc);

    await createEvent({
        objectId: payload.proposalID,
        type: EVENT_TYPES.FUNDING_REQUEST_INVOICES_UPLOADED
    });

    return updatedDoc
};
