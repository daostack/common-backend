import { DiscussionMessage } from "../../../shared/interfaces";
import { getDiscussionMessagsSnapshot } from "./getDiscussionMessagsSnapshot";

export const getDiscussionMessages = async (
  discussionId: string,
  limit = 1,
  startDoc = null
): Promise<DiscussionMessage[]> => {
  const discussionMessagesSnapshot = await getDiscussionMessagsSnapshot(
    discussionId,
    limit,
    startDoc
  );
  return discussionMessagesSnapshot.map(
    (message) => message.data() as DiscussionMessage
  );
};
