import { db } from "../../settings";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  updateOperation,
} from "../../util";
import { getMessageReactionId } from "../business/chatMessageReaction";
import { ChatMessagesSubcollection } from "../db/chatMessage/ChatMessagesSubcollection";
import { chatMessageReactionDb } from "../db/chatMessageReaction/chatMessageReactionDb";

export async function createChatMessageReaction(args: {
  channelId: string;
  messageId: string;
  userId: string;
  emoji: string;
}) {
  const { channelId, messageId, emoji, userId } = args;
  const reactionId = getMessageReactionId({ userId });
  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.Transaction,
      transaction,
    };
    const message = (
      await getOperation(
        dbConfig,
        ChatMessagesSubcollection(channelId).doc(messageId)
      )
    ).data();
    let reaction = await chatMessageReactionDb.get(
      { channelId, messageId, id: reactionId },
      false,
      dbConfig
    );
    const reactionCounts = message?.reactionCounts || {};
    // If the user has already reacted with the same emoji, replace the reaction
    if (reaction) {
      reactionCounts[reaction.emoji] = Math.max(
        (reactionCounts[reaction.emoji] || 0) - 1,
        0
      );
    }

    // Increment the reaction count
    const newCount = (reactionCounts[emoji] || 0) + 1;
    reactionCounts[emoji] = newCount;

    await updateOperation(
      dbConfig,
      ChatMessagesSubcollection(channelId).doc(messageId),
      {
        reactionCounts,
      }
    );

    await chatMessageReactionDb.add(
      { channelId, messageId, id: reactionId },
      { userId, emoji },
      dbConfig
    );
  });
}

export async function deleteChatMessageReaction(args: {
  channelId: string;
  messageId: string;
  userId: string;
}) {
  const { channelId, messageId, userId } = args;
  const reactionId = getMessageReactionId({ userId });
  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.Transaction,
      transaction,
    };
    const message = (
      await getOperation(
        dbConfig,
        ChatMessagesSubcollection(channelId).doc(messageId)
      )
    ).data();
    let reaction = await chatMessageReactionDb.get(
      { channelId, messageId, id: reactionId },
      false,
      dbConfig
    );
    const reactionCounts = message?.reactionCounts || {};
    if (!reaction) {
      return;
    }

    // Decrement the reaction count
    const { emoji } = reaction;
    const newCount = Math.max((reactionCounts[emoji] || 0) - 1, 0);
    if (newCount === 0) {
      delete reactionCounts[emoji];
    } else {
      reactionCounts[emoji] = newCount;
    }

    await updateOperation(
      dbConfig,
      ChatMessagesSubcollection(channelId).doc(messageId),
      {
        reactionCounts,
      }
    );

    await chatMessageReactionDb.delete(
      { channelId, messageId, id: reactionId },
      dbConfig
    );
  });
}
