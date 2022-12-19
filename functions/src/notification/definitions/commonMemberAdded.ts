import { commonsDb } from "../../commons/db";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { MemberAdmittance } from "../../shared/interfaces/governance/proposals/MemberAdmittance";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { getUserEmails } from "../utils/getUserEmails";


export const commonMemberAdded = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
        const common = await commonsDb.get(proposalData.data.args.commonId, true)
        const governance = await governanceDb.get({ commonId: common.id }, true)
        const proposer = await userDb.get(proposalData.data.args.proposerId, true)

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(common.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, { userIds: [proposer.uid] })

        return {
            commonData: common,
            proposer,
            bccRecepients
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
    email: ({ commonData, proposer, bccRecepients }: {
        commonData: Common;
        proposer: User;
        bccRecepients: string[]
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: proposer.email || env.mail.sender,
            bcc: [...bccRecepients, env.mail.sender],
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