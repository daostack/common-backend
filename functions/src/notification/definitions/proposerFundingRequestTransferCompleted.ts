import { commonsDb } from "../../commons/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";


export const proposerFundingRequestTransferCompleted = {
    data: async (objectId: string) => {
        const proposalData = await proposalsDb.get(objectId, true) as FundsAllocation;
        const commonData = await commonsDb.get(proposalData.data.args.commonId, true);

        const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)

        return {
            proposalOwnerData,
            proposalFundsRecipient: proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData,
            commonOwnerData: (await userDb.get(commonData.founderId, true)),
            proposalData
        };
    },
    email: ({ commonOwnerData, proposalData, proposalFundsRecipient }: {
        proposalOwnerData: User;
        commonOwnerData: User;
        proposalFundsRecipient: User;
        proposalData: FundsAllocation;
    }): IDynamicTemplateArgs[] => {

        return [
            {
                dest: proposalFundsRecipient.email,
                from: env.mail.payoutEmail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN,
                templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_USER_EN",
                dynamicTemplateData: {
                    userName: getUserFullName(proposalFundsRecipient),
                    userId: proposalFundsRecipient.uid,
                    proposalName: proposalData.data.args.title,
                    proposalId: proposalData.id
                }
            },
            {
                dest: commonOwnerData.email,
                from: env.mail.payoutEmail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN,
                templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_COMMON_OWNER_EN",
                dynamicTemplateData: {
                    userName: getUserFullName(commonOwnerData),
                    proposalName: proposalData.data.args.title,
                    proposalId: proposalData.id,
                    commonId: proposalData.data.args.commonId
                },
            },
            {
                dest: env.mail.adminMail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN,
                templateName: "FUNDING_REQUEST_TRANSFER_COMPLETED_ADMIN_EN",
                dynamicTemplateData: {
                    proposalName: proposalData.data.args.title,
                    proposalId: proposalData.id,
                    proposerId: proposalData.data.args.proposerId,
                    commonId: proposalData.data.args.commonId
                }
            }
        ];
    }
}