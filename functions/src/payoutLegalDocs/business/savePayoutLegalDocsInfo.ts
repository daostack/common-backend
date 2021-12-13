import { savePayoutLegalDocsInfoValidationSchema } from '../../shared/schemas/savePayoutLegalDocsInfoValidationSchema';
import { SavePayoutLegalDocsInfoPayload } from '../../shared/types/SavePayoutLegalDocsInfoPayload';
import { validate } from '../../util/validate';
import { updateProposal } from '../../proposals/database/updateProposal';

export const savePayoutLegalDocsInfo = async (payload: SavePayoutLegalDocsInfoPayload) => {
    await validate(payload, savePayoutLegalDocsInfoValidationSchema);

    const proposalDoc = {
        id: payload.proposalId,
        payoutLegalDocsInfo: payload.payoutLegalDocsInfo,
    };

    return await updateProposal(proposalDoc);
};
