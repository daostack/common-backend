import moment from "moment";
import { commonsDb } from "../../commons/db";
import { cardDb } from "../../payments/db/cards";
import { paymentDb } from "../../payments/db/payments";
import { env } from "../../shared/configs/env";
import { LocaleString } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { ICard } from "../../shared/interfaces/payments/cards/ICard";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";


export const paymentConfirmed = {
    data: async (paymentId: string) => {
        const payment = await paymentDb.get(paymentId, true);
        const card = await cardDb.get(payment.source.id);

        const user = await userDb.get(payment.userId, true);
        const common = await commonsDb.get(payment.commonId, true);

        return {
            payment,
            user,
            card,
            common
        };
    },
    email: ({ payment, user, card, common }: {
        payment: Payment;
        user: User;
        card: ICard;
        common: Common;
    }): IDynamicTemplateArgs[] => ([{
        dest: env.mail.sender,
        templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED_ADMIN,
        templateName: "USER_CONTRIBUTED_ADMIN",
        dynamicTemplateData: {
            firstName: user.firstName,
            commonName: common.name,
            commonLink: getCommonLink(payment.commonId),
            chargeDate: moment(new Date()).format('MMMM D, YYYY'),
            lastDigits: card.metadata.digits,
            chargeAmount: (payment.price.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: payment.price.currency }),
            fromEmail: env.mail.payoutEmail,
        }
    }])
}