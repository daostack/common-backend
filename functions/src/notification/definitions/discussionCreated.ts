import { getCommonMembersByCircles } from "../../commons/business/getCommonMembersByCircles";
import { commonsDb } from "../../commons/db/common";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { discussionDb } from "../../discussion/db";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonFeedObject } from "../../shared/interfaces/commons/CommonFeedObject";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { Discussion } from "../../shared/interfaces/discussions/Discussion";
import { userDb } from "../../users/db";
import { getDiscussionLink } from "../../util/getDiscussionLink";
import { isValidEmail } from "../utils/getUserEmails";

export const discussionCreated = {
    data: async (discussionId: string) => {
        const discussion = (await discussionDb.getDiscussion(discussionId, true));
        const commonId = discussion.commonId;
        const path = `Discussions/${commonId}/${discussionId}`;

        const commonMembersByVisibility: CommonMember[] = discussion.circleVisibility?.length ?
            await getCommonMembersByCircles(discussion.circleVisibility, commonId) :
            await CommonMembersSubcollectionDb.getMany({ commonId })

        const commonData = await commonsDb.get(commonId, true)

        const parentCommonName = commonData?.directParent?.commonId ? (await commonsDb.get(commonData?.directParent?.commonId, true)).name : '';

        const feedItem = await commonFeedDb.get(discussion.id, commonId, false);

        return {
            discussion,
            creator: (await userDb.get(discussion.ownerId, true)),
            commonData,
            parentCommonName,
            path,
            commonMembersByVisibility,
            feedItem
        };
    },
    notification: async ({ discussion, creator, commonData, path }: {
        discussion: Discussion;
        creator: User;
        commonData: Common;
        path: string;
    }): Promise<Record<string, string>> => (
        {
            title: `New discussion in ${commonData.name}`,
            body: `By ${getUserFullName(creator)}: "${discussion.title}"`,
            image: commonData.image || '',
            path
        }
    ),
    email: async ({
        discussion,
        creator,
        commonData,
        parentCommonName,
        commonMembersByVisibility,
        feedItem
    }: {
        discussion: Discussion,
        creator: User,
        commonData: Common,
        parentCommonName: string,
        commonMembersByVisibility: CommonMember[]
        feedItem: CommonFeedObject
    }): Promise<IDynamicTemplateArgs[]> => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses = new Set<string>()

        if (creator.email && !usedAddresses.has(creator.email)) {
            usedAddresses.add(creator.email)

            emailsToSend.push({
                dest: creator.email,
                bcc: [env.mail.sender],
                templateId: EMAIL_TEMPLATE_IDS.NEW_DISCUSSION_CREATOR_EN,
                dynamicTemplateData: {
                    userName: getUserFullName(creator),
                    commonName: parentCommonName ? parentCommonName : commonData.name,
                    projectName: parentCommonName ? commonData.name : '',
                    discussionName: discussion.title,
                    discussionLink: `${getDiscussionLink(discussion.id)}?item=${feedItem.id}`
                }
            })
        }

        await Promise.all(commonMembersByVisibility.map(async commonMember => {
            const user = await userDb.get(commonMember.userId, false)

            if (!user || !user.email) return

            try {
                if (await isValidEmail(user.email) && !usedAddresses.has(user.email)) {
                    usedAddresses.add(user.email)

                    emailsToSend.push({
                        dest: user.email,
                        bcc: [env.mail.sender],
                        templateId: EMAIL_TEMPLATE_IDS.NEW_DISCUSSION_CREATED,
                        dynamicTemplateData: {
                            userName: getUserFullName(user),
                            commonName: commonData.name,
                            discussionName: discussion.title,
                            discussionLink: `${getDiscussionLink(discussion.id)}?item=${feedItem.id}`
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