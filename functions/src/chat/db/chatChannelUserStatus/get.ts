import { isNil } from "lodash";
import { NotFoundError } from "../../../util/errors";
import { ChatChannelUserStatus } from "../../../shared/interfaces";
import { db } from "../../../settings";
import { SUBCOLLECTIONS } from "../../../shared/enums";

async function get(
  chatChannelId: string,
  userId: string,
  throws: true
): Promise<ChatChannelUserStatus | never>;
async function get(
  chatChannelId: string,
  userId: string,
  throws: false
): Promise<ChatChannelUserStatus | undefined>;
async function get(chatChannelId: string, userId: string, throws: boolean) {
  if (isNil(chatChannelId)) return undefined;
  if (isNil(userId)) return undefined;

  const chatChannelUserStatus = (
    await db
      .collectionGroup(SUBCOLLECTIONS.ChatChannelUserUnique)
      .where("chatChannelId", "==", chatChannelId)
      .where("userId", "==", userId)
      .get()
  ).docs[0];

  if (throws === true) {
    if (chatChannelUserStatus)
      return chatChannelUserStatus.data() as ChatChannelUserStatus;
    else throw new NotFoundError(chatChannelId, "ChatChannelUserStatus");
  }

  return chatChannelUserStatus?.data();
}

export { get };
