import { inboxItemDb } from "../../users/db/inbox";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { userDb } from "../../users/db";
import { CommonError } from "../../util/errors";
import { CreateChatChannelValidated } from "../controllers/createChatChannel";
import { chatChannelDb } from "../db/chatChannel";

export const createChatChannel = async ({
  userId,
  participants,
  description,
  name,
}: CreateChatChannelValidated) => {
  const commonsUserMemberAt = (
    await db
      .collectionGroup(SUBCOLLECTIONS.Members)
      .where("userId", "==", userId)
      .get()
  ).docs.map((ref) => ref.ref.path.split("/")[1]);

  await Promise.all(
    participants.map(async (participant) => {
      await userDb.get(participant, true);
    })
  );

  await Promise.all(
    participants.map(async (participant) => {
      if (
        !commonsUserMemberAt.find(async (commonId) => {
          return await CommonMembersSubcollectionDb.get(
            { commonId, userId: participant },
            false
          );
        })
      ) {
        throw new CommonError("User is not a member of one of your commons", {
          userId: participant,
        });
      }
    })
  );

  const chatChannel = await chatChannelDb.add({
    name,
    description,
    participants,
    createdBy: userId,
    messageCount: 0,
  });

  await Promise.all(
    [...new Set([...participants, userId])].map(async (participant) => {
      await db.runTransaction(async (transaction) => {
        await inboxItemDb.transactional.add(
          {
            type: "ChatChannel",
            itemId: chatChannel.id,
            userId: participant,
            updatedAt: chatChannel.updatedAt,
          },
          { transaction }
        );
      });
    })
  );

  return chatChannel;
};
