import { commonsDb } from "../../commons/db/common";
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


export const fundingRequestTrusteeRejected = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

        const common = await commonsDb.get(proposalData.data.args.commonId, true)
        const governance = await governanceDb.get({ commonId: common.id }, true)
        const proposer = await userDb.get(proposalData.data.args.proposerId, true)

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(common.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, { userIds: [proposer.uid] })


        return {
            proposalData,
            proposerData: proposer,
            bccRecepients
        };
    },
    notification: async ({ proposalData }: {
        proposalData: FundsAllocation;
    }) => {
        return {
            title: 'Invoices were rejected.',
            body: `Proposal: ${proposalData.data.args.title}, please reupload.`,
            image: '',
            path: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
        };
    },
    email: ({ proposerData, proposalData, bccRecepients }: {
        proposerData: User;
        proposalData: FundsAllocation;
        bccRecepients: string[];
    }): IDynamicTemplateArgs[] => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        emailsToSend.push({
            dest: proposerData.email || env.mail.sender,
            from: env.mail.payoutEmail,
            bcc: [...bccRecepients, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_USER_EN,
            dynamicTemplateData: {
                proposalId: proposalData.id,
                proposerName: getUserFullName(proposerData),
                uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
                rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
                proposalName: `${proposalData.data.args.title} ${!proposerData.email && '(Proposer has no Email address!)'}`
            },
        })

        emailsToSend.push({
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN,
            dynamicTemplateData: {
                proposalId: proposalData.id,
                proposerEmail: proposerData.email,
                proposerId: proposerData.uid,
                rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
                proposalName: proposalData.data.args.title
            }
        })

        return emailsToSend
    }
}