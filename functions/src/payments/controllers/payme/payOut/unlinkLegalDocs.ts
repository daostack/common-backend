import { responseExecutor } from '../../../../util/responseExecutor';
import { paymePayOutService } from '../../../services/payme/payOut';

export const unlinkLegalDocs = async (req, res, next) => {
    const proposalID = req.params.proposalID;

    if (!proposalID) return res.status(403).send('Missing proposalID query parameter.');

    await responseExecutor(
      async () => {
        return await paymePayOutService.unlinkPayoutLegalDocs(proposalID);
      }, {
        req,
        res,
        next,
        successMessage: 'The proposal\'s legal documents are successfully unlinked!',
      });
};
