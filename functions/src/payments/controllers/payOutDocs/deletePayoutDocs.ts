import { responseExecutor } from '../../../util/responseExecutor';
import { ArgumentError } from '../../../util/errors';
import { payOutDocsService } from '../../services/payOutDocs'

export const deletePayoutDocs = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const { proposalId } = req.body;

      if (!proposalId) {
        logger.error('Missing proposalId query parameter.', { proposalId });
        throw new ArgumentError('proposalId', proposalId);
      }

      return await payOutDocsService.deletePayoutDocs(proposalId);
    }, {
    req,
    res,
    next,
    successMessage: 'Payout docs successfully deleted!',
  });
};
