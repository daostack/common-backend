import { AddPayoutDocs } from '../../../shared/types/AddPayoutDocs';
import { proposalDb } from '../../../proposals/database';

export const addPayoutDocs = async (payload: AddPayoutDocs) => {
    const proposalDoc = {
        id: payload.proposalID,
        payoutDocs: payload.docsInfo
    };

    return await proposalDb.update(proposalDoc);
};
