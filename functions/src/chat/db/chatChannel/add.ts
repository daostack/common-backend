import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity, ChatChannel } from "../../../shared/interfaces";
import { ChatChannelCollection } from "./ChatChannelCollection";
import { DbOperationConfig, setOperation } from "../../../util";

export const add = async (
  chatChannel: Omit<ChatChannel, keyof BaseEntity>,
  dbConfig: DbOperationConfig
) => {
  const id = v4();

  const chatChannelDoc = {
    ...chatChannel,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id,
  };

  await setOperation(dbConfig, ChatChannelCollection.doc(id), chatChannelDoc);

  return chatChannelDoc;
};
