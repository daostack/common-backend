import { savePayoutLegalDocsInfoValidationSchema } from '../../../../shared/schemas/savePayoutLegalDocsInfoValidationSchema';
import { responseExecutor } from '../../../../util/responseExecutor';
import { validate } from '../../../../util/validate';
import { paymePayOutService } from '../../../services/payme/payOut';

export const savePayoutLegalDocsInfo = async (req, res, next) => {
    try {
        await validate(req.body, savePayoutLegalDocsInfoValidationSchema);
    } catch (e) {
        return res.status(403).send('Arguments validation error.');
    }

    await responseExecutor(
      async () => {
        return await paymePayOutService.savePayoutLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'The payout legal documents info successfully saved!',
      });
};
