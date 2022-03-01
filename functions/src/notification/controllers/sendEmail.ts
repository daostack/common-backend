import { env } from '../../shared/configs/env';
import { responseExecutor } from '../../util/responseExecutor';
import { validate } from '../../util/validate';
import { sendEmailValidationSchema } from '../../shared/schemas/sendEmailValidationSchema';
import { EMAIL_TEMPLATE_IDS } from '../../shared/enums/EMAIL_TEMPLATES';
import { CLIENT_EMAIL_TYPES } from '../../shared/enums/CLIENT_EMAIL_TYPES';
import { IDynamicTemplateArgs } from '../../shared/interfaces/ISendTemplatedEmailData';
import { sendMailDynamicTemplate } from '../email/mailer';

export const sendEmail = async (req, res, next) => {
    await responseExecutor(
        async () => {
          await validate(req.body, sendEmailValidationSchema);

          const {
            senderEmail,
            senderName,
            type,
            text,
          } = req.body;

          const emailTemplate: IDynamicTemplateArgs = {
            dest: env.mail.office,
            from: senderEmail,
            dynamicTemplateData: {
              userName: senderName,
              text,
            },
            templateId: EMAIL_TEMPLATE_IDS[CLIENT_EMAIL_TYPES[type]],
            templateName: CLIENT_EMAIL_TYPES[type],
          };
  
          return await sendMailDynamicTemplate(emailTemplate);
        }, {
          req,
          res,
          next,
          successMessage: 'The email has successfully sent!',
        });
};
