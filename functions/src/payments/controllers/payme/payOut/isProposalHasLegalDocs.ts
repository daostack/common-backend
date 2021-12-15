import { responseExecutor } from '../../../../util/responseExecutor';
import { paymePayOutService } from '../../../services/payme/payOut';

export const isProposalHasLegalDocs = async (req, res, next) => {
    const proposalID = req.params.proposalID;

    if (!proposalID) return res.status(403).send('Missing proposalID query parameter.');

    await responseExecutor(
      async () => {
        return await paymePayOutService.isProposalHasPayoutLegalDocs(proposalID);
      }, {
        req,
        res,
        next,
        successMessage: 'If the proposal has some linked legal documents.',
      });
};
