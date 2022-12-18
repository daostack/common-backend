import { commonsDb } from "../../commons/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { LocaleString, CURRENCIES } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { testFlag } from "../utils/testFlag";


export const fundingRequestAccepted = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;

        const commonData = await commonsDb.get(proposalData.data.args.commonId, true);

        const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)

        return {
            proposalData,
            commonData,
            proposalOwnerData,
            proposalFundsRecipient: proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData
        };
    },
    notification: async ({ proposalData, commonData }: {
        proposalData: FundsAllocation;
        commonData: Common;
    }) => {
        return {
            title: 'New mention',
            body: 'Your proposal was approved!',
            image: commonData.image || '',
            path: `Explore/${commonData.id}/${proposalData.id}`
        };
    },
    email: ({ proposalOwnerData, proposalData, commonData, proposalFundsRecipient }: {
        proposalOwnerData: User;
        proposalFundsRecipient: User;
        proposalData: FundsAllocation;
        commonData: Common;
    }): IDynamicTemplateArgs[] => {
        const from = proposalData.data.args.amount.amount === 0 ? env.mail.sender : env.mail.payoutEmail;
        return [
            ...(!proposalData.data.args.subcommonId && proposalData.data.args.amount ? [{
                dest: proposalFundsRecipient.email,
                from,
                bcc: [env.mail.payoutEmail],
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_USER_EN,
                templateName: "FUNDING_REQUEST_ACCEPTED_USER_EN",
                dynamicTemplateData: {
                    testFlag: testFlag(),
                    proposerName: getUserFullName(proposalFundsRecipient),
                    proposal: proposalData.data.args.title,
                    proposalId: proposalData.id,
                    fundingAmount: (proposalData.data.args.amount.amount / 100).toLocaleString(LocaleString.il, {
                        style: 'currency',
                        currency: CURRENCIES.ILS
                    }),
                    commonName: commonData.name,
                    fromEmail: from,
                    uploadInvoicesPageLink: `${env.endpoints.appDomain}/invoices/submission/${proposalData.id}`,
                }
            }] : [{
                dest: proposalOwnerData.email,
                from,
                bcc: [env.mail.payoutEmail],
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ZERO_AMOUNT_USER_EN,
                templateName: "FUNDING_REQUEST_ACCEPTED_ZERO_AMOUNT_USER_EN",
                dynamicTemplateData: {
                    testFlag: testFlag(),
                    userName: getUserFullName(proposalOwnerData),
                    proposal: proposalData.data.args.title,
                    proposalId: proposalData.id,
                    commonName: commonData.name,
                    fromEmail: from
                }
            }]),
            {
                dest: env.mail.adminMail,
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ADMIN_EN,
                templateName: "FUNDING_REQUEST_ACCEPTED_ADMIN_EN",
                dynamicTemplateData: {
                    testFlag: testFlag(),
                    commonName: commonData.name,
                    commonLink: getCommonLink(commonData.id),
                    commonBalance: (commonData.balance.amount / 100).toLocaleString(LocaleString.il, { style: 'currency', currency: CURRENCIES.ILS }),
                    commonId: commonData.id,
                    proposalId: proposalData.id,
                    userName: getUserFullName(proposalOwnerData),
                    userEmail: proposalOwnerData.email,
                    userId: proposalOwnerData.uid,
                    fundingAmount: (proposalData.data.args.amount.amount / 100).toLocaleString(LocaleString.il, {
                        style: 'currency',
                        currency: CURRENCIES.ILS
                    }),
                    submittedOn: proposalData.createdAt.toDate(),
                    passedOn: new Date(),
                    log: 'Funding request accepted'
                }
            }
        ];
    }
}