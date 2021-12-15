import { proposalDb } from '../../../../proposals/database';

export const unlinkPayoutLegalDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        payoutLegalDocsInfo: [],
        hasLegalDocs: false,
    };

    return await proposalDb.update(proposalDoc);
};
