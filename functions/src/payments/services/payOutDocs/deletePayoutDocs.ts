import { proposalDb } from '../../../proposals/database';

export const deletePayoutDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        payoutDocs: []
    };

    return await proposalDb.update(proposalDoc);
};
