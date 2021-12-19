import { savePayoutLegalDocsInfoValidationSchema } from '../../../../shared/schemas/savePayoutLegalDocsInfoValidationSchema';
import { responseExecutor } from '../../../../util/responseExecutor';
import { validate } from '../../../../util/validate';
import { paymePayOutService } from '../../../services/payme/payOut';

export const savePayoutLegalDocsInfo = async (req, res, next) => {
    await responseExecutor(
      async () => {
        await validate(req.body, savePayoutLegalDocsInfoValidationSchema);

        return await paymePayOutService.savePayoutLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'Payout\'s legal documents info successfully saved!',
      });
};
