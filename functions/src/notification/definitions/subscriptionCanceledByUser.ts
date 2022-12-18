import moment from "moment";
import { commonsDb } from "../../commons/db";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { Subscription, User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { subscriptionDb } from "../../subscriptions/db";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";


export const subscriptionCanceledByUser = {
    data: async (subscriptionId: string) => {
        const subscription = await subscriptionDb.get(subscriptionId, true);
        const user = await userDb.get(subscription.userId, true);
        const common = await commonsDb.get(subscription.commonId, true);

        return {
            subscription,
            user,
            common
        };
    },
    email: ({ subscription, user, common }: {
        subscription: Subscription;
        user: User;
        common: Common;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend = []

        if (user.email) emailsToSend.push({
            dest: user.email,
            templateId: EMAIL_TEMPLATE_IDS.SUBSCRIPTION_CANCELED_USER_EN,
            dynamicTemplateData: {
                firstName: user.firstName,
                dueDate: moment(subscription.dueDate.toDate()).format('MMMM D, YYYY'),
                commonName: common.name,
                commonLink: getCommonLink(common.id),
                fromEmail: env.mail.payoutEmail,
            }
        })

        return emailsToSend
    }
}