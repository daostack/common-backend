import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { MemberAdmittance } from "../../shared/interfaces/governance/proposals/MemberAdmittance";
import { userDb } from "../../users/db";
import { getCommonLink } from "../../util/getCommonLink";
import { getUserEmails } from "../utils/getUserEmails";


export const requestToJoinCreated = {
    data: async (proposalId: string) => {
        const proposalData = (await proposalsDb.get(proposalId, true)) as MemberAdmittance;
        const userData = await userDb.get(proposalData.data.args.proposerId, true)
        const votersCirclesIds = new Set<string>()

        Object.values(proposalData.global.weights).map(weight => Object.values(weight.circles.map).forEach(circleId => { votersCirclesIds.add(circleId) }))

        const commonMembersInAtLeastOneCircle = (await CommonMembersSubcollection(proposalData.data.args.commonId)
            .where('circleIds', 'array-contains-any', [...votersCirclesIds]).get())
            .docs.map(doc => doc.data().userId)

        const bccRecepients = await getUserEmails(commonMembersInAtLeastOneCircle, { userIds: [userData.uid] })

        const feedItem = await commonFeedDb.get(proposalData.id, proposalData.data.args.commonId, false);

        return {
            commonData: await commonsDb.get(proposalData.data.args.commonId, true),
            userData,
            proposalData,
            bccRecepients,
            feedItem
        };
    },
    notification: async ({ commonData, proposalData }: {
        commonData: Common,
        proposalData: MemberAdmittance
    }) => {
        return {
            title: `New members want to join ${commonData.name}`,
            body: 'Your Common has new pending members, view their requests and vote',
            image: commonData.image || '',
            path: `ProposalScreen/${commonData.id}/${proposalData.id}`
        }
    },
    email: ({ commonData, userData, bccRecepients, proposalData, feedItem }: {
        commonData: Common,
        userData: User,
        proposalData: MemberAdmittance
        bccRecepients: string[]
        feedItem: CommonFeedObject
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        const { global: { votingDuration, discussionDuration, quorum } } = proposalData;

        if (votingDuration === 0 && discussionDuration === 0 && quorum === 0) {
            return emailsToSend
        }

        emailsToSend.push({
            dest: userData.email || env.mail.sender,
            bcc: [...bccRecepients, env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.REQUEST_TO_JOIN_SUBMITTED_USER_EN,
            dynamicTemplateData: {
                userName: getUserFullName(userData),
                link: `${getCommonLink(commonData.id)}?item=${feedItem.id}`,
                commonName: commonData.name,
                fromEmail: env.mail.sender,
            }
        })

        return emailsToSend
    }
}