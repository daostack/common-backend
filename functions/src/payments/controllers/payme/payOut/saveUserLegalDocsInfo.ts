import { saveUserLegalDocsInfoValidationSchema } from '../../../../shared/schemas/saveUserLegalDocsInfoValidationSchema';
import { responseExecutor } from '../../../../util/responseExecutor';
import { validate } from '../../../../util/validate';
import { paymePayOutService } from '../../../services/payme/payOut';

export const saveUserLegalDocsInfo = async (req, res, next) => {
    await responseExecutor(
      async () => {
        await validate(req.body, saveUserLegalDocsInfoValidationSchema);

        return await paymePayOutService.saveUserLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'User\'s legal documents info successfully saved!',
      });
};
