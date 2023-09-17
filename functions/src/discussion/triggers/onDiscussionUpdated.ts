import * as functions from "firebase-functions";
import { RUNTIME_OPTIONS, env } from "../../shared/configs";
import {
  Discussion,
  DiscussionMessage,
  CommonFeedObject,
  DiscussionMessageOwnerType,
} from "../../shared/interfaces";

import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import { commonFeedDb } from "../../commons/db/commonFeed";
import { proposalsDb } from "../../proposals/db/proposals";
import { discussionMessageCollection } from "../db/discussionMessage";
import { feedItemFollowsDb } from "../../users/db/feedItemFollows";
import { inboxItemDb } from "../../users/db/inbox";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "../../settings";
import { DbOperationType, runManagerTransaction } from "../../util";

export const onDiscussionUpdated = functions
  .region(...env.functions.defaultRegion)
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore.document(`/${COLLECTIONS.Discussion}/{id}`)
  .onUpdate(async (update) => {
    const currDiscussion = update.after.data() as Discussion;
    const prevDiscussion = update.before.data() as Discussion;

    let messageContent: CommonFeedObject["data"]["lastMessage"] = undefined;
    let lastMessage: DiscussionMessage | undefined = undefined;
    let shouldDeleteLastMessage = false;
    try {
      if (
        prevDiscussion.lastMessage?.toMillis() !==
        currDiscussion.lastMessage?.toMillis()
      ) {
        lastMessage = (
          await discussionMessageCollection
            .where("discussionId", "==", currDiscussion.id)
            .orderBy("createdAt", "desc")
            .limit(1)
            .get()
        ).docs[0]?.data() as DiscussionMessage | undefined;
        if (lastMessage) {
          messageContent = {
            userName: lastMessage.ownerName,
            content: lastMessage.text,
            messageId: lastMessage.id,
            ...(lastMessage.ownerType === DiscussionMessageOwnerType.User
              ? {
                  ownerId: lastMessage.ownerId,
                  ownerType: lastMessage.ownerType,
                }
              : {
                  ownerType: lastMessage.ownerType,
                  ownerId: lastMessage.systemMessageData.userId,
                }),
          };
        } else {
          shouldDeleteLastMessage = true;
        }
      }
    } catch (err) {
      logger.error("onDiscussionUpdated: couldnt get last message", err);
    }

    const shouldUpdateLastMessage =
      !shouldDeleteLastMessage && !!messageContent;

    const feedItem = await commonFeedDb.get(
      {
        id: currDiscussion.proposalId || currDiscussion.id,
        commonId: currDiscussion.commonId,
      },
      false
    );

    if (feedItem) {
      if (currDiscussion?.proposalId) {
        await proposalsDb.update(currDiscussion.proposalId, {
          updatedAt: currDiscussion.updatedAt,
        });
      }

      if (shouldUpdateLastMessage && messageContent) {
        await commonFeedDb.update(
          {
            circleVisibility:
              currDiscussion?.circleVisibilityByCommon?.[
                currDiscussion.commonId
              ] || [],
            data: {
              lastMessage: messageContent,
              hasImages: !!lastMessage?.images?.length,
              hasFiles: !!lastMessage?.files?.length,
            },
            updatedAt: currDiscussion.lastMessage,
          },
          feedItem.data.id,
          currDiscussion.commonId,
          false
        );
      } else if (shouldDeleteLastMessage) {
        await db
          .collection(COLLECTIONS.Commons)
          .doc(currDiscussion.commonId)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .doc(feedItem.id)
          .update({
            "data.lastMessage": FieldValue.delete(),
            updatedAt: currDiscussion.lastMessage,
          });
      }

      if (
        lastMessage &&
        feedItem &&
        lastMessage.ownerType === DiscussionMessageOwnerType.User
      ) {
        const ownerId = lastMessage.ownerId;
        await runManagerTransaction(async (manager) => {
          const dbConfig = {
            manager,
            type: DbOperationType.TransactionManager,
          } as const;
          const follow = await feedItemFollowsDb.add(
            {
              type: feedItem.data.type,
              feedItemId: feedItem.id,
              emailSubscribed: true,
              pushSubscribed: true,
              commonId: currDiscussion.commonId,
            },
            ownerId,
            dbConfig
          );

          await inboxItemDb.add(
            {
              type: "FeedItemFollow",
              itemId: follow.id,
              userId: ownerId,
              updatedAt: feedItem.updatedAt,
            },
            dbConfig
          );
        });
      }
    }
  });
