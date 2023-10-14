import dayjs from "dayjs";
import { commonsDb } from "../../commons/db/common";
import { cardDb } from "../../payments/db/cards";
import { paymentDb } from "../../payments/db/payments";
import { formatPrice } from "../../reports/utils/formatPrice";
import { env } from "../../shared/configs";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import {
  Subscription,
  User,
  IDynamicTemplateArgs,
  Common,
  ICard,
} from "../../shared/interfaces";
import { subscriptionDb } from "../../subscriptions/db";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { getCommonLink } from "../../util/getCommonLink";

export const subscriptionPaymentConfirmed = {
  data: async (paymentId: string) => {
    const payment = await paymentDb.get(paymentId, true);
    const card = await cardDb.get(payment.source.id);

    if (!payment.subscriptionId)
      throw new CommonError(
        "recieved `EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED` for payment that doesnt have subscription id",
        { paymentId }
      );

    const subscription = await subscriptionDb.get(payment.subscriptionId, true);
    const user = await userDb.get(subscription.userId, true);
    const common = await commonsDb.get(subscription.commonId, true);

    return {
      subscription,
      user,
      card,
      common,
    };
  },
  email: async ({
    subscription,
    user,
    card,
    common,
  }: {
    subscription: Subscription;
    user: User;
    card: ICard;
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
      templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_SUCCESS_USER_EN,
      dynamicTemplateData: {
        firstName: user.firstName,
        commonName: common.name,
        commonLink: getCommonLink(subscription.commonId),
        chargeDate: dayjs(new Date()).format("MMMM D, YYYY"),
        lastDigits: card.metadata.digits,
        chargeAmount: formatPrice(subscription.price),
        fromEmail: env.mail.payoutEmail,
      },
    });

    return emailsToSend;
  },
};
