import { commonsDb } from "../../commons/db/common";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { getUserEmails } from "../utils/getUserEmails";


export const proposerFundingRequestTransferCompleted = {
    data: async (objectId: string) => {
        const proposalData = await proposalsDb.get(objectId, true) as FundsAllocation;
        const commonData = await commonsDb.get(proposalData.data.args.commonId, true);
        const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)
        const governance = await governanceDb.get({ commonId: commonData.id }, true)

        const proposalFundsRecipient = proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData
        const commonOwnerData = (await userDb.get(commonData.founderId, true));
        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(commonData.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)
        const bccRecepientsHighestCircle = await getUserEmails(highestCircleCommonMembers, { userIds: [proposalFundsRecipient.uid] })

        const allCommonMembers = (await CommonMembersSubcollectionDb.getMany({ commonId: commonData.id })).map(commonMember => commonMember.userId)
        const bccRecepientsAllCommonMembers = await getUserEmails(allCommonMembers, { emails: [...bccRecepientsHighestCircle], userIds: [proposalFundsRecipient.uid] })

        return {
            proposalOwnerData,
            proposalFundsRecipient,
            commonOwnerData,
            proposalData,
            bccRecepientsHighestCircle,
            bccRecepientsAllCommonMembers
        };
    },
    email: ({
        commonOwnerData,
        proposalData,
        proposalFundsRecipient,
        bccRecepientsHighestCircle,
        bccRecepientsAllCommonMembers
    }: {
        proposalOwnerData: User;
        commonOwnerData: User;
        proposalFundsRecipient: User;
        proposalData: FundsAllocation;
        bccRecepientsHighestCircle: string[];
        bccRecepientsAllCommonMembers: string[];
    }): IDynamicTemplateArgs[] => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: proposalFundsRecipient.email || env.mail.sender,
            from: env.mail.payoutEmail,
            bcc: [...bccRecepientsAllCommonMembers, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(proposalFundsRecipient),
                userId: proposalFundsRecipient.uid,
                proposalName: proposalData.data.args.title,
                proposalId: proposalData.id
            }
        })

        emailsToSend.push({
            dest: commonOwnerData.email || env.mail.sender,
            from: env.mail.payoutEmail,
            bcc: [...bccRecepientsHighestCircle],
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(commonOwnerData),
                proposalName: proposalData.data.args.title,
                proposalId: proposalData.id,
                commonId: proposalData.data.args.commonId
            },
        })

        emailsToSend.push({
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN,
            dynamicTemplateData: {
                proposalName: proposalData.data.args.title,
                proposalId: proposalData.id,
                proposerId: proposalData.data.args.proposerId,
                commonId: proposalData.data.args.commonId
            }
        })

        return emailsToSend
    }
}