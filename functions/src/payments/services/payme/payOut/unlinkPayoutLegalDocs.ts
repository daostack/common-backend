import { proposalDb } from '../../../../proposals/database';

export const unlinkPayoutLegalDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        legalDocsInfo: [],
        hasLegalDocs: false,
    };

    return await proposalDb.update(proposalDoc);
};
