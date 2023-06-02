import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity, ChatChannelUserStatus } from "../../../shared/interfaces";
import { isNil } from "lodash";
import { ChatChannelsUserStatusSubcollection } from "./chatChannelsUserStatusSubcollection";

export const add = async (
  chatChannelUserStatus: Omit<ChatChannelUserStatus, keyof BaseEntity>
) => {
  if (isNil(chatChannelUserStatus?.chatChannelId)) return undefined;

  const id = v4();

  const chatMessageUserStatusDoc: ChatChannelUserStatus = {
    ...chatChannelUserStatus,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await ChatChannelsUserStatusSubcollection(chatChannelUserStatus.chatChannelId)
    .doc(id)
    .set(chatMessageUserStatusDoc);

  return chatMessageUserStatusDoc;
};
