import { discussionMessageCollection } from ".";
import { DiscussionMessage } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
} from "../../../util";
import { ArgumentError, NotFoundError } from "../../../util/errors";

async function getDiscussionMessage(
  discussionMessageId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<DiscussionMessage | never>;
async function getDiscussionMessage(
  discussionMessageId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<DiscussionMessage | undefined>;
async function getDiscussionMessage(
  discussionMessageId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!discussionMessageId)
    throw new ArgumentError("discussionMessageId", discussionMessageId);

  const discussionMessage = await getOperation(
    dbConfig,
    discussionMessageCollection.doc(discussionMessageId)
  );

  if (throws === true) {
    if (discussionMessage.exists)
      return discussionMessage.data() as DiscussionMessage;
    else throw new NotFoundError(discussionMessageId, "discussionMessage");
  }

  return discussionMessage?.data();
}

export { getDiscussionMessage };
