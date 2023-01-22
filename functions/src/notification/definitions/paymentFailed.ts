import { commonsDb } from "../../commons/db/common";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";


export const paymentFailed = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true)) as FundsAllocation;
        return {
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            userData: (await userDb.get(proposalData.data.args.proposerId, true))
        };
    },
    email: ({ commonData, userData }: {
        commonData: Common;
        userData: User;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        if (userData.email) emailsToSend.push({
            dest: userData.email,
            bcc: [env.mail.adminMail],
            templateId: EMAIL_TEMPLATE_IDS.JOINED_COMMON_BUT_PAYMENT_FAILED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(userData),
                commonLink: getCommonLink(commonData.id),
                commonName: commonData.name,
                fromEmail: env.mail.payoutEmail,
            }
        })

        return emailsToSend
    }
}