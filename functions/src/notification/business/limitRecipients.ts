import { QueryDocumentSnapshot } from "firebase-admin/firestore";
import { discussionMessageDb } from "../../discussion/db";
import { NOTIFICATIONS_CONFIG } from "../../shared/configs";
import {
  DiscussionMessage,
  DiscussionMessageOwnerType,
} from "../../shared/interfaces";
import { excludeOwner } from "./excludeOwner";
import { handleUserFilter } from "./handleUserFilter";

/**
 *
 * [Notification limiting; users would stop
 * receiving comment notifications after 5 notifications were already sent
 * when the user comments, the counter is 'reset' and starting counting 5 notifications again
 *
 * @param  discussionOwner        - owner of the discussion/proposal
 * @param  discussionId           - id of the discussion/proposal
 * @return userFilter             - array of users that should be notified about this comment
 */
export const limitRecipients = async (
  discussionOwner: string,
  discussionId: string,
  discussionMessageOwner?: string
) => {
  let users = [],
    lastDoc = null,
    didBreak = false;
  const userFilter: string[] = [];

  do {
    const messages: QueryDocumentSnapshot<DiscussionMessage>[] =
      await discussionMessageDb.getDiscussionMessagsSnapshot(
        discussionId,
        NOTIFICATIONS_CONFIG.MESSAGES_LIMIT,
        lastDoc
      );

    // the last doc from which to start counting the next batch of messages
    lastDoc = messages[messages.length - 1];

    users = messages.flatMap((message) => {
      const data = message.data() as DiscussionMessage;
      if (data.ownerType === DiscussionMessageOwnerType.System) return [];
      return [data.ownerId];
    });

    // when this is the first comment, users will be empty, discussionOwner should get this notification, if we get here after a few baches, it's fine
    messages.length < NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
      users.push(discussionOwner);

    didBreak = handleUserFilter(users, userFilter);
  } while (
    userFilter.length <= NOTIFICATIONS_CONFIG.MAX_NOTIFICATIONS_COUNT &&
    users.length >= NOTIFICATIONS_CONFIG.MESSAGES_LIMIT &&
    !didBreak
  );

  if (!discussionMessageOwner) {
    return userFilter;
  }

  return excludeOwner(userFilter, discussionMessageOwner);
};
