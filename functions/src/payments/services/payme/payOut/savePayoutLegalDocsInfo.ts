import { SavePayoutLegalDocsInfoPayload } from '../../../../shared/types/SavePayoutLegalDocsInfoPayload';
import { proposalDb } from '../../../../proposals/database';

export const savePayoutLegalDocsInfo = async (payload: SavePayoutLegalDocsInfoPayload) => {
    const proposalDoc = {
        id: payload.proposalID,
        payoutLegalDocsInfo: payload.payoutLegalDocsInfo,
        hasLegalDocs: true,
    };

    return await proposalDb.update(proposalDoc);
};
