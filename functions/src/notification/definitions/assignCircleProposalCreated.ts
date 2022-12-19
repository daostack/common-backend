import { commonsDb } from "../../commons/db";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { IDynamicTemplateArgs, User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { AssignCircle } from "../../shared/interfaces/governance/proposals/AssignCircle";
import { userDb } from "../../users/db";
import { getProposalLink } from "../../util/getProposalLink";
import { getUserEmails } from "../utils/getUserEmails";

export const assignCircleProposalCreated = {
    data: async (objectId: string) => {
        const proposalData = (await proposalsDb.get(objectId, true)) as AssignCircle;

        const votersCirclesIds = new Set<string>()

        Object.values(proposalData.global.weights)
            .map(weight => Object.values(weight.circles.map).forEach(circleId => { votersCirclesIds.add(circleId) }))

        const commonMembersInAtLeastOneCircle = (await CommonMembersSubcollection(proposalData.data.args.commonId)
            .where('circleIds', 'array-contains-any', [...votersCirclesIds]).get())
            .docs.map(doc => doc.data().userId)

        const recepients = await getUserEmails(commonMembersInAtLeastOneCircle, {})

        return {
            proposalData,
            commonData: (await commonsDb.get(proposalData.data.args.commonId, true)),
            userData: (await userDb.get(proposalData.data.args.proposerId, true)),
            recepients
        };
    },

    email: async ({ commonData, userData, proposalData, recepients }: {
        proposalData: AssignCircle;
        commonData: Common;
        userData: User;
        recepients: string[]
    }): Promise<IDynamicTemplateArgs[]> => {

        const emailsToSend: IDynamicTemplateArgs[] = []

        const { global: { votingDuration, discussionDuration, quorum } } = proposalData;

        if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
            return emailsToSend
        }

        await Promise.all(recepients.map(async userId => {
            const user = await userDb.get(userId, false)

            if (!user || !userData.email) return;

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
        }))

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

        return emailsToSend
    }

}