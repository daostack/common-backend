import { env } from '../../shared/configs/env';
import { responseExecutor } from '../../util/responseExecutor';
import { sendEmailValidationSchema } from '../../shared/schemas/sendEmail';
import { EMAIL_TEMPLATE_IDS } from '../../shared/enums/EMAIL_TEMPLATES';
import { CLIENT_EMAIL_TYPES } from '../../shared/enums/CLIENT_EMAIL_TYPES';
import { IDynamicTemplateArgs } from '../../shared/interfaces/ISendTemplatedEmailData';
import { sendMailDynamicTemplate } from '../email/mailer';
import { NextFunction, Request, Response } from 'express';

export const sendEmail = async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      const validatedEmail = await sendEmailValidationSchema.validate(req.body);

      const {
        senderEmail,
        senderName,
        type,
        text,
      } = validatedEmail;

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
