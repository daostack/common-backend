import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { getHighestCircle } from "../../governance/business/getHighestCircle";
import { governanceDb } from "../../governance/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { LocaleString, CURRENCIES } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { getUserEmails } from "../utils/getUserEmails";
import { testFlag } from "../utils/testFlag";


export const fundingRequestAccepted = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;
        const commonData = await commonsDb.get(proposalData.data.args.commonId, true);
        const proposalOwnerData = await userDb.get(proposalData.data.args.proposerId, true)
        const proposalFundsRecipient = proposalData.data.args.otherMemberId ? (await userDb.get(proposalData.data.args.otherMemberId, true)) : proposalOwnerData
        const governance = await governanceDb.get({ commonId: commonData.id }, true)

        const highestCircle = getHighestCircle(governance.circles)

        const highestCircleCommonMembers = (await CommonMembersSubcollection(commonData.id)
            .where('circleIds', 'array-contains', highestCircle.id).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(highestCircleCommonMembers, {})

        const feedItem = await commonFeedDb.get(proposalData.id, commonData.id, false);

        return {
            proposalData,
            commonData,
            proposalOwnerData,
            proposalFundsRecipient,
            bccRecepients,
            feedItem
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
    email: ({ proposalOwnerData, proposalData, commonData, proposalFundsRecipient, bccRecepients, feedItem }: {
        proposalOwnerData: User;
        proposalFundsRecipient: User;
        proposalData: FundsAllocation;
        commonData: Common;
        bccRecepients: string[];
        feedItem: CommonFeedObject;
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        const from = proposalData.data.args.amount.amount === 0 ? env.mail.sender : env.mail.payoutEmail;

        if (proposalData.data.args?.amount?.amount > 0) {
            emailsToSend.push({
                dest: proposalFundsRecipient.email || env.mail.payoutEmail,
                from,
                bcc: [...bccRecepients, env.mail.adminMail],
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_USER_EN,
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
            })
        } else {
            emailsToSend.push({
                dest: proposalOwnerData.email || env.mail.sender,
                from,
                bcc: [...bccRecepients],
                templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ZERO_AMOUNT_USER_EN,
                dynamicTemplateData: {
                    testFlag: testFlag(),
                    userName: getUserFullName(proposalOwnerData),
                    proposal: proposalData.data.args.title,
                    proposalId: proposalData.id,
                    commonName: commonData.name,
                    fromEmail: from
                }
            })
        }

        emailsToSend.push({
            dest: env.mail.adminMail,
            templateId: EMAIL_TEMPLATE_IDS.FUNDING_REQUEST_ACCEPTED_ADMIN_EN,
            dynamicTemplateData: {
                testFlag: testFlag(),
                commonName: commonData.name,
                commonLink: `${getCommonLink(commonData.id)}?item=${feedItem.id}`,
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
        })

        return emailsToSend
    }
}