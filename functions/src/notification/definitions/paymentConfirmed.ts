import { commonsDb } from "../../commons/db/common";
import { paymentDb } from "../../payments/db/payments";
import { formatPrice } from "../../reports/utils/formatPrice";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";


export const paymentConfirmed = {
    data: async (paymentId: string) => {
        const payment = await paymentDb.get(paymentId, true);

        const user = await userDb.get(payment.userId, true);
        const common = await commonsDb.get(payment.commonId, true);

        return {
            payment,
            user,
            common
        };
    },
    email: ({ payment, user, common }: {
        payment: Payment;
        user: User;
        common: Common;
    }): IDynamicTemplateArgs[] => ([{
        dest: user.email || env.mail.sender,
        bcc: [env.mail.sender],
        templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED,
        dynamicTemplateData: {
            userName: getUserFullName(user),
            commonName: common.name,
            reccuringContribution: payment.subscriptionId ? 'recurring' : 'one time',
            contributionSum: formatPrice(payment.price),
            commonLink: getCommonLink(common.id)
        }
    }])
}