import { responseExecutor } from '../../../../util/responseExecutor';
import { ArgumentError } from '../../../../util/errors';
import { paymePayOutService } from '../../../services/payme/payOut';

export const hasLegalDocs = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const proposalID = req.params.proposalID;

      if (!proposalID) {
        logger.error('Missing proposalID query parameter.', { proposalID });
        throw new ArgumentError('proposalID', proposalID);
      }

      const hasLegalDocs = await paymePayOutService.hasLegalDocs(proposalID);

      return { hasLegalDocs };
    }, {
      req,
      res,
      next,
      successMessage: 'If the proposal has some linked legal documents.',
    });
};
