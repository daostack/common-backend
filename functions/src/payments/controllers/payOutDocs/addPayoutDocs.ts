import { addPayoutDocsInfoValidationSchema } from '../../../shared/schemas/addPayoutDocsInfo';
import { responseExecutor } from '../../../util/responseExecutor';
import { payOutDocsService } from '../../services/payOutDocs';

export const addPayoutDocs = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const validatedPayoutDocs = await addPayoutDocsInfoValidationSchema.validate(req.body);

      return await payOutDocsService.addPayoutDocs(validatedPayoutDocs);
    }, {
    req,
    res,
    next,
    successMessage: 'Payout docs successfully saved!',
  });
};
