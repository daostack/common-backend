import { saveUserLegalDocsInfoValidationSchema } from '../../../../shared/schemas/saveUserLegalDocsInfoValidationSchema';
import { responseExecutor } from '../../../../util/responseExecutor';
import { validate } from '../../../../util/validate';
import { paymePayOutService } from '../../../services/payme/payOut';

export const saveUserLegalDocsInfo = async (req, res, next) => {
    try {
        await validate(req.body, saveUserLegalDocsInfoValidationSchema);
    } catch (e) {
        return res.status(403).send('Arguments validation error.');
    }

    await responseExecutor(
      async () => {
        return await paymePayOutService.saveUserLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'The payout legal documents info successfully saved!',
      });
};
