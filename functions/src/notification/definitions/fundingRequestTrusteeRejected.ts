import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";


export const fundingRequestTrusteeRejected = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

        return {
            proposalData,
            proposerData: (await userDb.get(proposalData.data.args.proposerId, true)),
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
    email: ({ proposerData, proposalData }: {
        proposerData: User;
        proposalData: FundsAllocation;
    }): IDynamicTemplateArgs[] => {

        return [
            {
                dest: proposerData.email,
                from: env.mail.payoutEmail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_USER_EN,
                templateName: "FUNDING_REQUEST_INVOICES_REJECTED_USER_EN",
                dynamicTemplateData: {
                    proposalId: proposalData.id,
                    proposerName: getUserFullName(proposerData),
                    uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
                    rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
                    proposalName: proposalData.data.args.title
                },
            },
            {
                dest: env.mail.adminMail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN,
                templateName: "FUNDING_REQUEST_INVOICES_REJECTED_ADMIN_EN",
                dynamicTemplateData: {
                    proposalId: proposalData.id,
                    proposerEmail: proposerData.email,
                    proposerId: proposerData.uid,
                    rejectionReason: proposalData.data.legal.payoutDocsRejectionReason,
                    proposalName: proposalData.data.args.title
                }
            }
        ];
    }
}