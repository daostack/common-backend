import { addPayoutDocsInfoValidationSchema } from '../../../shared/schemas/addPayoutDocsInfoValidationSchema';
import { responseExecutor } from '../../../util/responseExecutor';
import { validate } from '../../../util/validate';
import { payOutDocsService } from '../../services/payOutDocs';

export const addPayoutDocs = async (req, res, next) => {
    await responseExecutor(
      async () => {
        await validate(req.body, addPayoutDocsInfoValidationSchema);

        return await payOutDocsService.addPayoutDocs(req.body);
      }, {
        req,
        res,
        next,
        successMessage: 'Payout docs successfully saved!',
      });
};
