import { responseExecutor } from '../../../util/responseExecutor';
import { ArgumentError } from '../../../util/errors';
import { payOutDocsService } from '../../services/payOutDocs'

export const trusteeDecisionPayoutDocs = async (req, res, next) => {
    await responseExecutor(
      async () => {
        const { approved, proposalId } = req.body;

        if (approved === null || !proposalId) {
          logger.error('Missing parameter at trustee desicion ', req.body);
          throw new ArgumentError('approved or proposalId', req.body);
        }

        return await payOutDocsService.trusteeDecisionPayoutDocs(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'Payout docs successfully deleted!',
      });
};
