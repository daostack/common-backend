import { isArray, isNil } from "lodash";
import { commonsDb } from "../../commons/db/common";
import { discussionMessageDb, discussionDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";
import { getUserFullName } from "../../reports/utils/getUserFullName";
import { EMAIL_TEMPLATE_IDS } from "../../shared/enums";
import { User, IDynamicTemplateArgs , Common , Discussion , DiscussionMessage , CommonFeedObject } from "../../shared/interfaces";
import { userDb } from "../../users/db";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { getCommonLink } from "../../util/getCommonLink";
import { richTextToPlainText } from "../../discussion/business/discussionMessage/utils/textExtractor";


export const messageCreated = {
    data: async (messageId: string) => {
        const discussionMessage = await discussionMessageDb.getDiscussionMessage(messageId, true);
        const discussion = await discussionDb.getDiscussion(discussionMessage.discussionId, true);
        const proposal = await proposalsDb.get(discussionMessage.discussionId, false);
        const commonId = discussionMessage.commonId
            || proposal?.data.args.commonId;

        if (isNil(commonId)) throw new Error('commonId not found')

        const common = await commonsDb.get(commonId, true)
        const parentCommonName = common?.directParent?.commonId ? (await commonsDb.get(common?.directParent?.commonId, true)).name : '';

        const path = discussionMessage.commonId
            ? `Discussions/${commonId}/${discussionMessage.discussionId}`
            : `ProposalScreen/${commonId}/${discussionMessage.discussionId}/1`; // 1 is tabIndex of chats in ProposalScreen

        let reciever = undefined;

        const feedItem = await commonFeedDb.get(proposal?.id || discussion.id, commonId, false);

        try {
            if (discussionMessage.parentId) {
                const parentMessage = await discussionMessageDb.getDiscussionMessage(discussionMessage.parentId, true);
                if (parentMessage.ownerType === 'user') {
                    reciever = await userDb.get(parentMessage.ownerId, true)
                }
            };

        } catch (e) { logger.error('reciever not found', { discussionMessage }) }

        let discussionMessageText: string = discussionMessage.text ?? '';

        try {
            const parsedMessage = JSON.parse(discussionMessage.text);

            if (isArray(parsedMessage)) {
                discussionMessageText = richTextToPlainText(parsedMessage);
            }
        } catch (e) {
            logger.notice('failed to parse discussionMessage.text, using default', { discussionMessage })
        }

        return {
            ...discussionMessage.ownerType === 'user' ? {
                sender: (await userDb.get(discussionMessage.ownerId, true)),
                senderType: 'user'
            } : {
                senderType: 'system'
            },
            discussionOwner: (await userDb.get(discussion.ownerId, true)),
            reciever,
            discussionMessage,
            commonData: (await commonsDb.get(commonId, true)),
            path,
            discussion,
            parentCommonName,
            feedItem,
            discussionMessageText
        };
    },
    notification: async ({ sender, commonData, path }: {
        sender?: User;
        commonData: Common;
        path: string;
    }): Promise<Record<string, string>> => (
        {
            title: `New comment!`,
            body: sender ? `The member ${getUserFullName(sender)} commented in "${commonData.name}"` : `The system commented in "${commonData.name}"`,
            image: commonData.image || '',
            path
        }
    ),
    email: async ({ sender, discussionOwner, parentCommonName, commonData, reciever, discussionMessage, discussion, feedItem, discussionMessageText }: {
        sender?: User;
        discussionOwner: User;
        commonData: Common;
        reciever: User | undefined,
        discussionMessage: DiscussionMessage,
        discussion: Discussion,
        parentCommonName: string
        feedItem: CommonFeedObject,
        discussionMessageText: string
    }): Promise<IDynamicTemplateArgs[]> => {
      const emailsToSend: IDynamicTemplateArgs[] = [];

      if (discussionMessage.ownerType === "system") {
        return emailsToSend;
      }

      const usedAddresses = new Set<string>();

      if (
        discussionMessage.ownerType === "user" &&
        discussionOwner.uid === discussionMessage.ownerId &&
        discussionOwner.email
      )
        usedAddresses.add(discussionOwner.email);

      if (reciever?.email && (!sender || reciever.uid !== sender.uid)) {
        usedAddresses.add(reciever.email);

        emailsToSend.push({
          dest: reciever.email,
          templateId: EMAIL_TEMPLATE_IDS.REPLY_ON_MY_MESSAGE,
          dynamicTemplateData: {
            userName: getUserFullName(reciever),
            commonName: parentCommonName ? parentCommonName : commonData.name,
            projectName: parentCommonName ? commonData.name : "",
            discussionName: discussion.title,
            ...(sender && {
              replyUser: getUserFullName(sender),
            }),
            messageLink: `${getCommonLink(commonData.id)}?item=${
              feedItem.id
            }&message=${discussionMessage.id}`,
            messageContent: discussionMessageText,
          },
        });
      }

      if (
        discussionOwner?.email &&
        !usedAddresses.has(discussionOwner?.email)
      ) {
        usedAddresses.add(discussionOwner.email);

        emailsToSend.push({
          dest: discussionOwner.email,
          templateId:
            EMAIL_TEMPLATE_IDS.ACTIVITY_REPORT_NEW_MESSAGE_IN_YOUR_DISCUSSION_EN,
          dynamicTemplateData: {
            userName: getUserFullName(discussionOwner),
            commonName: parentCommonName ? parentCommonName : commonData.name,
            projectName: parentCommonName ? commonData.name : "",
            discussionName: discussion.title,
            ...(sender && {
              otherUserName: getUserFullName(sender),
            }),
            messageLink: `${getCommonLink(commonData.id)}?item=${
              feedItem.id
            }&message=${discussionMessage.id}`,
            messageContent: discussionMessageText,
          },
        });
      }

      return emailsToSend;
    }
}
