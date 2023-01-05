import { commonsDb } from "../../commons/db/common";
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
        const common = await commonsDb.get(proposalData.data.args.commonId, true)
        const proposer = await userDb.get(proposalData.data.args.proposerId, true)


        return {
            commonData: common,
            proposer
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
    email: ({ commonData, proposer }: {
        commonData: Common;
        proposer: User;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: proposer.email || env.mail.sender,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.COMMON_MEMBER_ADDED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(proposer),
                commonLink: getCommonLink(commonData.id),
                commonName: commonData.name,
                fromEmail: env.mail.sender,
            }
        })

        return emailsToSend
    }
}