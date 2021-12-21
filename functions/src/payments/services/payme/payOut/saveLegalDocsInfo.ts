import { SaveLegalDocsInfoPayload } from '../../../../shared/types/SaveLegalDocsInfoPayload';
import { proposalDb } from '../../../../proposals/database';

export const saveLegalDocsInfo = async (payload: SaveLegalDocsInfoPayload) => {
    const proposalDoc = {
        id: payload.proposalID,
        legalDocsInfo: payload.legalDocsInfo,
        hasLegalDocs: true,
    };

    return await proposalDb.update(proposalDoc);
};
