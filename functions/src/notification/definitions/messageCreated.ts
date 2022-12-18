import { commonsDb } from "../../commons/db";
import { discussionMessageDb, discussionDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { env } from "../../shared/configs/env";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums/EMAIL_TEMPLATES";
import { User, IDynamicTemplateArgs } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";
import { Discussion } from "../../shared/interfaces/discussions/Discussion";
import { DiscussionMessage } from "../../shared/interfaces/discussions/DiscussionMessage";
import { userDb } from "../../users/db";
import { getDiscussionMessageLink } from "../../util/getDiscussionMessageLink";


export const messageCreated = {
    data: async (messageId: string) => {
        const discussionMessage = await discussionMessageDb.getDiscussionMessage(messageId, true);
        const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true);
        const commonId = discussionMessage.commonId
            || (await proposalsDb.get(discussionMessage.discussionId, true))?.data.args.commonId;

        const path = discussionMessage.commonId
            ? `Discussions/${commonId}/${discussionMessage.discussionId}`
            : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

        let reciever = undefined;

        try {
            if (discussionMessage.parentId) {
                const recieverId = (await discussionMessageDb.getDiscussionMessage(discussionMessage.parentId, true)).ownerId
                reciever = await userDb.get(recieverId, true)
            };

        } catch (e) { logger.error('reciever not found', { discussionMessage }) }

        return {
            sender: (await userDb.get(discussionMessage.ownerId, true)),
            reciever,
            discussionMessage,
            commonData: (await commonsDb.get(commonId, true)),
            path,
            discussion
        };
    },
    notification: async ({ sender, commonData, path }: {
        sender: User;
        commonData: Common;
        path: string;
    }): Promise<Record<string, string>> => (
        {
            title: `New comment!`,
            body: `The member ${getUserFullName(sender)} commented in "${commonData.name}"`,
            image: commonData.image || '',
            path
        }
    ),
    email: ({ sender, commonData, reciever, discussionMessage, discussion }: {
        sender: User;
        commonData: Common;
        reciever: User | undefined,
        discussionMessage: DiscussionMessage
        discussion: Discussion
    }): IDynamicTemplateArgs[] => {
        const dest = reciever ? reciever.email : env.mail.sender
        const bcc = []
        if (reciever) bcc.push(env.mail.sender)
        return [{
            dest,
            bcc,
            templateId: EMAIL_TEMPLATE_IDS.REPLY_ON_MY_MESSAGE,
            templateName: "REPLY_ON_MY_MESSAGE",
            dynamicTemplateData: {
                userName: reciever ? getUserFullName(reciever) : 'Admin',
                commonName: commonData.name,
                discussionName: discussion.title,
                replyUser: getUserFullName(sender),
                messageLink: getDiscussionMessageLink(discussionMessage.id),
                messageContent: discussionMessage.text
            }
        }]
    }
}