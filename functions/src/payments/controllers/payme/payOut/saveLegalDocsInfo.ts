import { saveLegalDocsInfoValidationSchema } from '../../../../shared/schemas/saveLegalDocsInfoValidationSchema';
import { responseExecutor } from '../../../../util/responseExecutor';
import { validate } from '../../../../util/validate';
import { paymePayOutService } from '../../../services/payme/payOut';

export const saveLegalDocsInfo = async (req, res, next) => {
    await responseExecutor(
      async () => {
        await validate(req.body, saveLegalDocsInfoValidationSchema);

        return await paymePayOutService.saveLegalDocsInfo(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'Payout\'s legal documents info successfully saved!',
      });
};
