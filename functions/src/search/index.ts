import {
  UnauthorizedError,
  authenticate,
  commonRouter,
  isDefined,
} from "../util";
import { responseExecutor } from "../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { ExpressAppConfig, InboxItem } from "../shared/interfaces";
import { InboxItemsSubcollection } from "../users/db/inbox/InboxCollection";
import { discussionDb } from "../discussion/db";
import { DISCUSSION_PREDEFINED_TYPES } from "../shared/enums";
import { commonsDb } from "../commons/db/common";
import { chatChannelDb } from "../chat/db/chatChannel";
import { userDb } from "../users/db";
import { getUserDisplayName } from "../util/user";
import Fuse from "fuse.js";

const router = commonRouter();

router.use(authenticate);

router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      let inboxQuery = InboxItemsSubcollection(req.user.uid).orderBy(
        "itemUpdatedAt",
        "desc"
      );

      const inbox = (await inboxQuery.get()).docs.map((doc) => doc.data());

      const feedItemFollowsInbox = inbox.filter(
        (item) => item.type === "FeedItemFollow"
      ) as Extract<InboxItem, { type: "FeedItemFollow" }>[];
      const chatChannelsInbox = inbox.filter(
        (item) => item.type === "ChatChannel"
      ) as Extract<InboxItem, { type: "ChatChannel" }>[];

      const items = (
        await Promise.all([
          ...feedItemFollowsInbox.map(async (feedItemFollowInbox) => {
            if (!feedItemFollowInbox.discussionId) {
              return undefined;
            }
            const discussion = await discussionDb.getDiscussion(
              feedItemFollowInbox.discussionId,
              false
            );
            if (!discussion) {
              return undefined;
            }
            let title = discussion.title;
            if (
              discussion.predefinedType === DISCUSSION_PREDEFINED_TYPES.HOME
            ) {
              const common = await commonsDb.get(
                feedItemFollowInbox.commonId,
                false
              );
              if (!common) {
                return undefined;
              }
              title = `${common.name} - ${discussion.title}`;
            }
            return {
              discussionId: discussion.id,
              commonId: feedItemFollowInbox.commonId,
              feedItemId: feedItemFollowInbox.itemId,
              type: feedItemFollowInbox.feedItemType,
              unread: feedItemFollowInbox.unread,
              updatedAt: feedItemFollowInbox.itemUpdatedAt,
              title,
            };
          }),
          ...chatChannelsInbox.map(async (chatChannelInbox) => {
            const chatChannel = await chatChannelDb.get(
              chatChannelInbox.itemId,
              false
            );
            if (!chatChannel) {
              return undefined;
            }
            const participants = (
              await Promise.all(
                chatChannel.participants.map(async (participantId) => {
                  const participantUser = await userDb.get(
                    participantId,
                    false
                  );
                  return participantUser;
                })
              )
            ).filter(isDefined);
            let title = participants
              .filter((participant) => participant.uid !== req.user?.uid)
              .map((participant) => getUserDisplayName(participant))
              .join(", ");
            return {
              chatChannelId: chatChannel.id,
              type: "ChatChannel",
              unread: chatChannelInbox.unread,
              updatedAt: chatChannelInbox.itemUpdatedAt,
              title,
            };
          }),
        ])
      ).filter(isDefined);

      const fuse = new Fuse(items, {
        keys: ["title"],
        ignoreLocation: true,
        threshold: 0.2,
      });

      const results = fuse.search(req.body.term).map((result) => {
        return result.item;
      });

      return { results };
    },
    {
      req,
      res,
      next,
      successMessage: `Searched successfully`,
    }
  );
});

export const searchAppConfig: ExpressAppConfig = {
  router,
};
