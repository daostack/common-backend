import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { userDb } from "../../users/db";

export const paymeSellerValidationRejected = {
  data: async (userId: string) => {
    const user = await userDb.get(userId, true);
    return {
      user,
    };
  },
  email: async ({ user }: { user: User }): Promise<IDynamicTemplateArgs[]> => {
    const emailsToSend: IDynamicTemplateArgs[] = [];

    emailsToSend.push({
      ...(user.email
        ? {
            dest: { type: "users", users: [user] },
            bcc: {
              type: "emails",
              emails: [env.mail.sender],
            },
          }
        : {
            dest: { type: "emails", emails: [env.mail.sender] },
          }),
      templateId: EMAIL_TEMPLATE_IDS.PAYME_SELLER_VALIDATION_REJECTED_USER_EN,
      dynamicTemplateData: {
        firstName: user.firstName,
        fromEmail: env.mail.payoutEmail,
      },
    });

    return emailsToSend;
  },
};
