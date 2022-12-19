import { commonsDb } from "../../commons/db";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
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

        const allCommonMembers = (await CommonMembersSubcollectionDb.getMany({ commonId })).map(commonMember => commonMember.userId)
        const bccRecepients = await getUserEmails(allCommonMembers, { userIds: [discussion.ownerId] })

        return {
            discussion,
            creator: (await userDb.get(discussion.ownerId, true)),
            commonData: (await commonsDb.get(commonId, true)),
            path,
            bccRecepients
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
    email: ({
        discussion,
        creator,
        commonData,
        bccRecepients
    }: {
        discussion: Discussion,
        creator: User,
        commonData: Common,
        bccRecepients: string[]
    }): IDynamicTemplateArgs[] => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        if (creator.email) emailsToSend.push({
            dest: creator.email,
            bcc: [...bccRecepients, env.mail.sender],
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