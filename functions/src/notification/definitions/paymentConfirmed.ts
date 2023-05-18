import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { paymentDb } from "../../payments/db/payments";
import { formatPrice } from "../../reports/utils/formatPrice";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { Payment } from "../../shared/interfaces/payments/Payment";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { isValidEmail } from "../utils/getUserEmails";


export const paymentConfirmed = {
    data: async (paymentId: string) => {
        const payment = await paymentDb.get(paymentId, true);
        const contributer = await userDb.get(payment.userId, true);

        const common = await commonsDb.get(payment.commonId, true)
        const governance = await governanceDb.get({ commonId: common.id }, true)
        const parentCommonName = common?.directParent?.commonId ? (await commonsDb.get(common?.directParent?.commonId, true)).name : '';

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(common.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data())

        const feedItem = await commonFeedDb.get(payment.id, common.id, false);

        return {
            contributer,
            payment,
            common,
            highestCircleCommonMembers,
            parentCommonName,
            feedItem
        }
    },

    email: async ({ payment, contributer, common, highestCircleCommonMembers, parentCommonName, feedItem }: {
        payment: Payment;
        contributer: User;
        common: Common;
        highestCircleCommonMembers: CommonMember[];
        parentCommonName: string;
        feedItem: CommonFeedObject
    }): Promise<IDynamicTemplateArgs[]> => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses = new Set<string>();

        await Promise.all(highestCircleCommonMembers.map(async commonMember => {
            const user = await userDb.get(commonMember.userId, false)

            if (!user || !user.email) return;

            try {

                if (user.email && await isValidEmail(user.email) && !usedAddresses.has(user.email)) {
                    usedAddresses.add(user.email)

                    emailsToSend.push({
                        dest: user.email,
                        templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED_LEADERS_EN,
                        dynamicTemplateData: {
                            userName: getUserFullName(user),
                            commonName: parentCommonName ? parentCommonName : common.name,
                            projectName: parentCommonName ? common.name : '',
                            contributionSum: formatPrice(payment.price),
                            contributerUser: getUserFullName(contributer),
                        }
                    })
                }
            } catch (e) {
                logger.error('Could not send email', e)
            }

        }))

        emailsToSend.push({
            dest: contributer.email || env.mail.sender,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.USER_CONTRIBUTED,
            dynamicTemplateData: {
                userName: getUserFullName(contributer),
                commonName: common.name,
                reccuringContribution: payment.subscriptionId ? 'recurring' : 'one time',
                contributionSum: formatPrice(payment.price),
                commonLink: `${getCommonLink(common.id)}?item=${feedItem.id}`
            }
        })

        return emailsToSend
    }
}
