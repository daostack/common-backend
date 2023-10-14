import { commonsDb } from "../../commons/db/common";
import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import { User, IDynamicTemplateArgs, Common } from "../../shared/interfaces";
import { subscriptionDb } from "../../subscriptions/db";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";

export const subscriptionCanceledByPaymentFailure = {
  data: async (subscriptionId: string) => {
    const subscription = await subscriptionDb.get(subscriptionId, true);
    const user = await userDb.get(subscription.userId, true);
    const common = await commonsDb.get(subscription.commonId, true);

    return {
      common,
      user,
    };
  },
  email: async ({
    user,
    common,
  }: {
    user: User;
    common: Common;
  }): Promise<IDynamicTemplateArgs[]> => {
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
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_FAILED_USER_EN,
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(common.id),
        fromEmail: env.mail.payoutEmail,
      },
    });

    return emailsToSend;
  },
};
