import { getCommonMembersByCircles } from "../../commons/business/getCommonMembersByCircles";
import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { CurrencySymbols } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { IDynamicTemplateArgs, User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { FundsAllocation } from "../../shared/interfaces/governance/proposals/FundsAllocation";
import { userDb } from "../../users/db";
import { getProposalLink } from "../../util/getProposalLink";
import { isValidEmail } from "../utils/getUserEmails";

export const fundingRequestCreated = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as FundsAllocation;


        const votersCirclesIds = new Set<string>()

        Object.values(proposalData.global.weights)
            .map(weight => Object.values(weight.circles.map).forEach(circleId => { votersCirclesIds.add(circleId) }))

        const commonMembersInAtLeastOneCircle = await getCommonMembersByCircles([...votersCirclesIds], proposalData.data.args.commonId)

        const commonData = await commonsDb.get(proposalData.data.args.commonId, true)

        const parentCommonName = commonData?.directParent?.commonId ? (await commonsDb.get(commonData?.directParent?.commonId, true)).name : '';

        const feedItem = await commonFeedDb.get(proposalData.id, commonData.id, false);

        return {
            proposalData,
            commonData,
            parentCommonName,
            proposer: (await userDb.get(proposalData.data.args.proposerId, true)),
            commonMembersInAtLeastOneCircle,
            feedItem
        };
    },

    notification: async ({ proposalData, commonData, proposer }: {
        proposalData: FundsAllocation;
        commonData: Common;
        proposer: User;
    }) => {
        return {
            title: 'A new funding proposal in your Common!',
            body: `Your fellow member ${getUserFullName(proposer)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.data.args.amount.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
            image: commonData.image || '',
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`
        };
    },

    email: async ({ commonData, parentCommonName, proposer, proposalData, commonMembersInAtLeastOneCircle, feedItem }: {
        proposalData: FundsAllocation;
        commonData: Common;
        parentCommonName: string;
        proposer: User;
        commonMembersInAtLeastOneCircle: CommonMember[]
        feedItem: CommonFeedObject
    }): Promise<IDynamicTemplateArgs[]> => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses = new Set<string>()

        const { global: { votingDuration, discussionDuration, quorum } } = proposalData;

        if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
            return emailsToSend
        }

        if (proposer.email && !usedAddresses.has(proposer.email)) {
            usedAddresses.add(proposer.email);

            emailsToSend.push({
                dest: proposer.email || env.mail.sender,
                bcc: [env.mail.sender],
                templateId: EMAIL_TEMPLATE_IDS.NEW_PROPOSAL_PROPOSER_EN,
                dynamicTemplateData: {
                    userName: getUserFullName(proposer),
                    commonName: parentCommonName ? parentCommonName : commonData.name,
                    projectName: parentCommonName ? commonData.name : '',
                    proposalLink: `${getProposalLink(proposalData.id)}?item=${feedItem.id}`,
                    proposalName: proposalData.data.args.title,
                }
            })
        }

        await Promise.all(commonMembersInAtLeastOneCircle.map(async commonMember => {
            const user = await userDb.get(commonMember.userId, false)

            if (!user || !user.email) return;

            try {

                if (user.email && await isValidEmail(user.email) && !usedAddresses.has(user.email)) {
                    usedAddresses.add(user.email)

                    emailsToSend.push({
                        dest: user.email,
                        templateId: EMAIL_TEMPLATE_IDS.NEW_PROPOSAL_EN,
                        dynamicTemplateData: {
                            userName: getUserFullName(user),
                            commonName: commonData.name,
                            proposalLink: `${getProposalLink(proposalData.id)}?item=${feedItem.id}`,
                            proposalName: proposalData.data.args.title,
                        }
                    })
                }
            } catch (e) {
                logger.error('Could not send email', e)
            }

        }))

        return emailsToSend
    }

}