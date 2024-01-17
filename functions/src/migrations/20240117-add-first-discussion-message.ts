import { v4 } from "uuid";
import { discussionCollection } from "../discussion/db/discussion/discussionCollection";
import { discussionMessageCollection } from "../discussion/db/discussionMessage";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
  SystemDiscussionMessageType,
} from "../shared/interfaces";
import { userDb } from "../users/db";
import { getUserDisplayName } from "../util/user";
import { DbOperationType, createEvent, setOperation } from "../util";
import { EVENT_TYPES } from "../shared/enums";
import { Timestamp } from "firebase-admin/firestore";

const migration = async () => {
  const discussionsSnap = await discussionCollection.get();
  await Promise.all(
    discussionsSnap.docs.map(async (discussionDoc) => {
      const discussion = discussionDoc.data();
      const messagesCount = (
        await discussionMessageCollection
          .where("discussionId", "==", discussion.id)
          .count()
          .get()
      ).data().count;
      if (messagesCount === 0) {
        const user = await userDb.get(discussion.ownerId, true);
        const userName = getUserDisplayName(user);

        const type = discussion.proposalId ? "proposal" : "discussion";

        const text = [
          {
            type: "paragraph",
            children: [
              { text: `This ${type} was created by ` },
              {
                type: "mention",
                displayName: userName,
                userId: user.uid,
                children: [{ text: "" }],
              },
            ],
          },
        ];
        const message: DiscussionMessage = {
          commonId: discussion.commonId,
          discussionId: discussion.id,
          ownerName: "System",
          ownerAvatar: "",
          text: JSON.stringify(text),
          mentions: [user.uid],
          ownerType: DiscussionMessageOwnerType.System,
          systemMessageType: SystemDiscussionMessageType.StreamCreatedInternal,
          systemMessageData: {
            type: discussion.proposalId ? "proposal" : "discussion",
            userId: user.uid,
          },
          id: v4(),
          hasUncheckedItems: false,
          createdAt: Timestamp.fromMillis(
            discussion.createdAt.toMillis() + 1000
          ),
          updatedAt: Timestamp.fromMillis(
            discussion.createdAt.toMillis() + 1000
          ),
        };

        await setOperation(
          { type: DbOperationType.NonAtomic },
          discussionMessageCollection.doc(message.id),
          message
        );

        await createEvent({
          userId: undefined,
          objectId: message.id,
          type: EVENT_TYPES.MESSAGE_CREATED,
        });
      }
    })
  );
};

(async () => await migration())();
