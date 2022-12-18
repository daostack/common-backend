import { commonsDb } from "../../commons/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { MemberAdmittance } from "../../shared/interfaces/governance/proposals/MemberAdmittance";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";


export const commonMemberAdded = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
        return {
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            userData: (await userDb.get(proposalData.data.args.proposerId, true))
        };
    },
    notification: async ({ commonData }: {
        commonData: Common;
    }): Promise<Record<string, string>> => {
        return {
            title: 'Congrats!',
            body: `Your request to join "${commonData.name}" was accepted, you are now a member!`,
            image: commonData.image || '',
            path: `CommonProfile/${commonData.id}`
        }
    },
    email: ({ commonData, userData }: {
        commonData: Common;
        userData: User;
    }): IDynamicTemplateArgs => {
        return {
            dest: userData.email,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_USER_EN,
            templateName: "COMMON_MEMBER_ADDED_USER_EN",
            dynamicTemplateData: {
                userName: getUserFullName(userData),
                commonLink: getCommonLink(commonData.id),
                commonName: commonData.name,
                fromEmail: env.mail.sender,
            }
        };
    }
}