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


export const requestToJoinCreated = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
        return {
            commonData: await commonsDb.get(proposalData.data.args.commonId, true),
            userData: await userDb.get(proposalData.data.args.proposerId, true),
            proposalData
        };
    },
    notification: async ({ commonData, proposalData }: {
        commonData: Common,
        proposalData: MemberAdmittance
    }) => {
        return {
            title: `New members want to join ${commonData.name}`,
            body: 'Your Common has new pending members, view their requests and vote',
            image: commonData.image || '',
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`
        }
    },
    email: ({ commonData, userData }: {
        commonData: Common,
        userData: User,
    }): IDynamicTemplateArgs[] => {
        const emailsToSend = []

        if (userData.email) emailsToSend.push({
            dest: userData.email,
            templateId: EMAIL_TEMPLATE_IDS.REQUEST_TO_JOIN_SUBMITTED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(userData),
                link: getCommonLink(commonData.id),
                commonName: commonData.name,
                fromEmail: env.mail.sender,
            }
        })

        return emailsToSend
    }
}