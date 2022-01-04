import { AddPayoutDocs } from '../../../shared/types/AddPayoutDocs';
import { proposalDb } from '../../../proposals/database';

export const addPayoutDocs = async (payload: AddPayoutDocs) => {
    const proposalDoc = {
        id: payload.proposalID,
        payoutDocs: payload.payoutDocs,
        payoutDocsComment: payload.payoutDocsComment,
    };

    return await proposalDb.update(proposalDoc);
};
