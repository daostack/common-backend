import { STATUS_CODES } from '../../../../shared/enums/STATUS_CODES';
import { ArgumentError } from '../../../../util/errors';
import { paymePayOutService } from '../../../services/payme/payOut';

export const hasLegalDocs = async (req, res, next) => {
  try {
    const proposalID = req.params.proposalID;

    if (!proposalID) {
      logger.error('Missing proposalID query parameter.', { proposalID });
      throw new ArgumentError('proposalID', proposalID);
    }

    const result = await paymePayOutService.hasLegalDocs(proposalID);

    logger.info('Request action successfully finished execution.', {
      requestId: req.requestId,
      result,
    });

    res
      .status(STATUS_CODES.Ok)
      .json(result);

      return next();
  } catch(error) {
    logger.debug('An error occurred while executing the request', { error });

    return next(error);
  }
};
