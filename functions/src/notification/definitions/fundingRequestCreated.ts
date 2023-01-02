import { getCommonMembersByCircles } from "../../commons/business/getCommonMembersByCircles";
import { commonsDb } from "../../commons/db/common";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { CurrencySymbols } from "../../shared/enums/CURRENCIES";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { IDynamicTemplateArgs, User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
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

        return {
            proposalData,
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            userData: (await userDb.get(proposalData.data.args.proposerId, true)),
            commonMembersInAtLeastOneCircle
        };
    },

    notification: async ({ proposalData, commonData, userData }: {
        proposalData: FundsAllocation;
        commonData: Common;
        userData: User;
    }) => {
        return {
            title: 'A new funding proposal in your Common!',
            body: `Your fellow member ${getUserFullName(userData)} is asking for ${CurrencySymbols.SHEKEL}${proposalData.data.args.amount.amount / 100} for their proposal in "${commonData.name}". See the proposal and vote.`,
            image: commonData.image || '',
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`
        };
    },

    email: async ({ commonData, userData, proposalData, commonMembersInAtLeastOneCircle }: {
        proposalData: FundsAllocation;
        commonData: Common;
        userData: User;
        commonMembersInAtLeastOneCircle: CommonMember[]
    }): Promise<IDynamicTemplateArgs[]> => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses: Record<string, boolean> = {}

        const { global: { votingDuration, discussionDuration, quorum } } = proposalData;

        if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
            return emailsToSend
        }

        await Promise.all(commonMembersInAtLeastOneCircle.map(async commonMember => {
            const user = await userDb.get(commonMember.userId, false)

            if (!user || !userData.email) return;

            try {

                if (user.email && await isValidEmail(user.email) && !usedAddresses[user.email]) {
                    usedAddresses[user.email] = true

                    emailsToSend.push({
                        dest: userData.email,
                        templateId: EMAIL_TEMPLATE_IDS.NEW_PROPOSAL_EN,
                        dynamicTemplateData: {
                            userName: getUserFullName(user),
                            commonName: commonData.name,
                            proposalLink: getProposalLink(proposalData.id),
                            proposalName: proposalData.data.args.title,
                        }
                    })
                }
            } catch (e) {
                logger.error('Could not send email', e)
            }

        }))

        if (userData.email && !usedAddresses[userData.email]) {
            emailsToSend.push({
                dest: userData.email || env.mail.sender,
                bcc: [env.mail.sender],
                templateId: EMAIL_TEMPLATE_IDS.NEW_PROPOSAL_EN,
                dynamicTemplateData: {
                    userName: getUserFullName(userData),
                    commonName: commonData.name,
                    proposalLink: getProposalLink(proposalData.id),
                    proposalName: proposalData.data.args.title,
                }
            })
        }

        return emailsToSend
    }

}