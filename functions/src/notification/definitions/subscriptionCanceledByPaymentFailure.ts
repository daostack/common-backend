import { commonsDb } from "../../commons/db/common";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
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
            user
        };
    },
    email: ({ user, common }: {
        user: User;
        common: Common;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: user.email || env.mail.sender,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CHARGE_FAILED_USER_EN,
            dynamicTemplateData: {
                firstName: user.firstName,
                commonName: common.name,
                commonLink: getCommonLink(common.id),
                fromEmail: env.mail.payoutEmail,
            }
        })

        return emailsToSend
    }
}