import { commonsDb } from "../../commons/db";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { CommonMembersSubcollection } from "../../commons/db/commonMembers/CommonMembersSubcollection";
import { discussionDb } from "../../discussion/db";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { Discussion } from "../../shared/interfaces/discussions/Discussion";
import { userDb } from "../../users/db";
import { getDiscussionLink } from "../../util/getDiscussionLink";
import { getUserEmails } from "../utils/getUserEmails";

export const discussionCreated = {
    data: async (discussionId: string) => {
        const discussion = (await discussionDb.getDiscussion(discussionId, true));
        const commonId = discussion.commonId;
        const path = `Discussions/${commonId}/${discussionId}`;

        const commonMembersByVisibility = discussion.circleVisibility?.length ?
            (await CommonMembersSubcollection(commonId)
                .where('circleIds', 'array-contains-any', [...discussion.circleVisibility]).get())
                .docs.map(doc => doc.data().userId) :
            (await CommonMembersSubcollectionDb.getMany({ commonId })).map(commonMember => commonMember.userId)

        const recepients = await getUserEmails(commonMembersByVisibility, { userIds: [discussion.ownerId] })

        return {
            discussion,
            creator: (await userDb.get(discussion.ownerId, true)),
            commonData: (await commonsDb.get(commonId, true)),
            path,
            recepients
        };
    },
    notification: async ({ discussion, creator, commonData, path }: {
        discussion: Discussion;
        creator: User;
        commonData: Common;
        path: string;
    }): Promise<Record<string, string>> => (
        {
            title: `New post in ${commonData.name}`,
            body: `By ${getUserFullName(creator)}: "${discussion.title}"`,
            image: commonData.image || '',
            path
        }
    ),
    email: async ({
        discussion,
        creator,
        commonData,
        recepients
    }: {
        discussion: Discussion,
        creator: User,
        commonData: Common,
        recepients: string[]
    }): Promise<IDynamicTemplateArgs[]> => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        await Promise.all(recepients.map(async userId => {
            const user = await userDb.get(userId, false)

            if (!user || !user.email) return

            emailsToSend.push({
                dest: user?.email,
                bcc: [env.mail.sender],
                templateId: EMAIL_TEMPLATE_IDS.NEW_DISCUSSION_CREATED,
                dynamicTemplateData: {
                    "userName": getUserFullName(creator),
                    "commonName": commonData.name,
                    "discussionName": discussion.title,
                    "discussionLink": getDiscussionLink(discussion.id)
                }
            })
        }))

        emailsToSend.push({
            dest: creator.email || env.mail.sender,
            bcc: [env.mail.sender],
            templateId: EMAIL_TEMPLATE_IDS.NEW_DISCUSSION_CREATED,
            dynamicTemplateData: {
                "userName": getUserFullName(creator),
                "commonName": commonData.name,
                "discussionName": discussion.title,
                "discussionLink": getDiscussionLink(discussion.id)
            }
        })

        return emailsToSend
    }
}