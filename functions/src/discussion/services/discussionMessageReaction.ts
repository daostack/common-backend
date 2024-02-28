import {
  discussionMessageCollection,
  discussionMessageDb,
} from "../db/discussionMessage";
import { getMessageReactionId } from "../business/discussionMessageReaction";
import { db } from "../../settings";
import {
  DbOperationConfig,
  DbOperationType,
  updateOperation,
} from "../../util";
import { discussionMessageReactionDb } from "../db/discussionMessageReaction/discussionMessageReactionDb";

export async function createDiscussionMessageReactionService(args: {
  messageId: string;
  userId: string;
  emoji: string;
}) {
  const { messageId, emoji, userId } = args;
  const reactionId = getMessageReactionId({ userId });
  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.Transaction,
      transaction,
    };
    const message = await discussionMessageDb.getDiscussionMessage(
      messageId,
      true,
      dbConfig
    );
    let reaction = await discussionMessageReactionDb.get(
      { messageId, id: reactionId },
      false,
      dbConfig
    );
    const reactionCounts = message.reactionCounts || {};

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
      discussionMessageCollection.doc(messageId),
      {
        reactionCounts,
      }
    );

    await discussionMessageReactionDb.add(
      { messageId, id: reactionId },
      { userId, emoji },
      dbConfig
    );
  });
}

export async function deleteDiscussionMessageReactionService(args: {
  messageId: string;
  userId: string;
}) {
  const { messageId, userId } = args;
  const reactionId = getMessageReactionId({ userId });
  await db.runTransaction(async (transaction) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.Transaction,
      transaction,
    };
    const message = await discussionMessageDb.getDiscussionMessage(
      messageId,
      true,
      dbConfig
    );
    let reaction = await discussionMessageReactionDb.get(
      { messageId, id: reactionId },
      false,
      dbConfig
    );
    const reactionCounts = message.reactionCounts || {};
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
      discussionMessageCollection.doc(messageId),
      {
        reactionCounts,
      }
    );

    await discussionMessageReactionDb.delete(
      { messageId, id: reactionId },
      dbConfig
    );
  });
}
