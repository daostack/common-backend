import { proposalDb } from '../../../proposals/database';

export const deletePayoutDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        payoutDocs: [],
        payoutDocsComment: ''
    };

    return await proposalDb.update(proposalDoc);
};
