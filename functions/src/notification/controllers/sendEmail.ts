import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { sendEmailValidationSchema } from '../../shared/schemas/sendEmailValidationSchema';
import { sendEmailToReceiver } from '../services/sendEmailToReceiver';

export const sendEmail = async (req, res, next) => {
    await responseExecutor(
        async () => {
          await validate(req.body, sendEmailValidationSchema);
  
          return await sendEmailToReceiver(req.body);
        }, {
          req,
          res,
          next,
          successMessage: 'The email has successfully sent!',
        });
};
