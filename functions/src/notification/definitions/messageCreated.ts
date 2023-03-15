import { commonsDb } from "../../commons/db/common";
import { discussionMessageDb, discussionDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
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

        const common = await commonsDb.get(commonId, true)
        const parentCommonName = common?.directParent?.commonId ? (await commonsDb.get(common?.directParent?.commonId, true)).name : '';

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
            discussionOwner: (await userDb.get(discussion.ownerId, true)),
            reciever,
            discussionMessage,
            commonData: (await commonsDb.get(commonId, true)),
            path,
            discussion,
            parentCommonName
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
    email: async ({ sender, discussionOwner, parentCommonName, commonData, reciever, discussionMessage, discussion }: {
        sender: User;
        discussionOwner: User;
        commonData: Common;
        reciever: User | undefined,
        discussionMessage: DiscussionMessage,
        discussion: Discussion,
        parentCommonName: string
    }): Promise<IDynamicTemplateArgs[]> => {
        const emailsToSend: IDynamicTemplateArgs[] = []

        const usedAddresses = new Set<string>();

        if (discussionOwner.uid === discussionMessage.ownerId && discussionOwner.email) usedAddresses.add(discussionOwner.email)

        if (reciever?.email && reciever.uid !== sender.uid) {
            usedAddresses.add(reciever.email)

            emailsToSend.push({
                dest: reciever.email,
                templateId: EMAIL_TEMPLATE_IDS.REPLY_ON_MY_MESSAGE,
                dynamicTemplateData: {
                    userName: getUserFullName(reciever),
                    commonName: parentCommonName ? parentCommonName : commonData.name,
                    projectName: parentCommonName ? commonData.name : '',
                    discussionName: discussion.title,
                    replyUser: getUserFullName(sender),
                    messageLink: getDiscussionMessageLink(discussionMessage.id),
                    messageContent: discussionMessage.text
                }
            })
        }

        if (discussionOwner?.email && !usedAddresses.has(discussionOwner?.email)) {
            usedAddresses.add(discussionOwner.email)

            emailsToSend.push({
                dest: discussionOwner.email,
                templateId: EMAIL_TEMPLATE_IDS.ACTIVITY_REPORT_NEW_MESSAGE_IN_YOUR_DISCUSSION_EN,
                dynamicTemplateData: {
                    userName: getUserFullName(discussionOwner),
                    commonName: parentCommonName ? parentCommonName : commonData.name,
                    projectName: parentCommonName ? commonData.name : '',
                    discussionName: discussion.title,
                    otherUserName: getUserFullName(sender),
                    messageLink: getDiscussionMessageLink(discussionMessage.id),
                    messageContent: discussionMessage.text
                }
            })
        }

        return emailsToSend
    }
}
