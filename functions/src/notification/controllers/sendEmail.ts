import { env } from "../../shared/configs";
import { responseExecutor } from "../../util/responseExecutor";
import { sendEmailValidationSchema } from "../../shared/schemas";
import { EMAIL_TEMPLATE_IDS, CLIENT_EMAIL_TYPES } from "../../shared/enums";
import { IDynamicTemplateArgs } from "../../shared/interfaces";
import { sendMailDynamicTemplate } from "../utils/mailer";
import { NextFunction, Request, Response } from "express";

export const sendEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedEmail = await sendEmailValidationSchema.validate(req.body);

      const { senderEmail, senderName, type, text } = validatedEmail;

      const emailTemplate: IDynamicTemplateArgs = {
        dest: {
          type: "emails",
          emails: [env.mail.office],
        },
        from: senderEmail,
        dynamicTemplateData: {
          userName: senderName,
          text,
        },
        templateId: EMAIL_TEMPLATE_IDS[CLIENT_EMAIL_TYPES[type]],
      };

      return await sendMailDynamicTemplate(emailTemplate);
    },
    {
      req,
      res,
      next,
      successMessage: "The email has successfully sent!",
    }
  );
};
