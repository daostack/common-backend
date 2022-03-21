import { proposalsDb } from '../../../proposals/db';

export const deletePayoutDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        payoutDocs: [],
        payoutDocsComment: ''
    };

    return await proposalsDb.update(proposalDoc);
};
