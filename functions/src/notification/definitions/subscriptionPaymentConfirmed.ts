import moment from "moment";
import { commonsDb } from "../../commons/db";
import { cardDb } from "../../payments/db/cards";
import { paymentDb } from "../../payments/db/payments";
import { env } from "../../shared/configs/env";
import { LocaleString } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { Subscription, User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { ICard } from "../../shared/interfaces/payments/cards/ICard";
import { subscriptionDb } from "../../subscriptions/db";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { getCommonLink } from "../../util/getCommonLink";


export const subscriptionPaymentConfirmed = {
    data: async (paymentId: string) => {
        const payment = await paymentDb.get(paymentId, true);
        const card = await cardDb.get(payment.source.id);

        if (!payment.subscriptionId)
            throw new CommonError("recieved `EVENT_TYPES.SUBSCRIPTION_PAYMENT_CONFIRMED` for payment that doesnt have subscription id", { paymentId })

        const subscription = await subscriptionDb.get(payment.subscriptionId, true);
        const user = await userDb.get(subscription.userId, true);
        const common = await commonsDb.get(subscription.commonId, true);

        return {
            subscription,
            user,
            card,
            common
        };
    },
    email: ({ subscription, user, card, common }: {
        subscription: Subscription;
        user: User;
        card: ICard;
        common: Common;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: user.email || env.mail.sender,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_SUCCESS_USER_EN,
            dynamicTemplateData: {
                firstName: user.firstName,
                commonName: common.name,
                commonLink: getCommonLink(subscription.commonId),
                chargeDate: moment(new Date()).format('MMMM D, YYYY'),
                lastDigits: card.metadata.digits,
                chargeAmount: (subscription.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: subscription.price.currency }),
                fromEmail: env.mail.payoutEmail,
            }
        })

        emailsToSend.push({
            dest: env.mail.sender,
            templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED_ADMIN,
            dynamicTemplateData: {
                firstName: user.firstName,
                commonName: common.name,
                commonLink: getCommonLink(subscription.commonId),
                chargeDate: moment(new Date()).format('MMMM D, YYYY'),
                lastDigits: card.metadata.digits,
                chargeAmount: (subscription.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: subscription.price.currency }),
                fromEmail: env.mail.payoutEmail,
            }
        })

        return emailsToSend;
    }
}