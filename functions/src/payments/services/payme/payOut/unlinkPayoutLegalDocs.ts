import { proposalDb } from '../../../../proposals/database';

export const unlinkPayoutLegalDocs = async (proposalID: string) => {
    const proposalDoc = {
        id: proposalID,
        legalDocsInfo: []
    };

    return await proposalDb.update(proposalDoc);
};
