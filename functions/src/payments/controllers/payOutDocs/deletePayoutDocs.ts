import { responseExecutor } from '../../../util/responseExecutor';
import { ArgumentError } from '../../../util/errors';
import { payOutDocsService } from '../../services/payOutDocs'

export const deletePayoutDocs = async (req, res, next) => {
    await responseExecutor(
      async () => {
        const { proposalID } = req.body;

        if (!proposalID) {
          logger.error('Missing proposalID query parameter.', { proposalID });
          throw new ArgumentError('proposalID', proposalID);
        }

        return await payOutDocsService.deletePayoutDocs(proposalID);
      }, {
        req,
        res,
        next,
        successMessage: 'Payout docs successfully deleted!',
      });
};
