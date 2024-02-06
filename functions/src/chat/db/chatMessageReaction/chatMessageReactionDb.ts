import { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import {
  AnyTransactionOperationConfig,
  DbFactory,
  deleteOperation,
} from "../../../util";
import { ChatMessageReactionCollection } from "./collection";
import { ChatMessageReaction } from "../../../shared/interfaces";

const refGetter = (args: {
  channelId: string;
  messageId: string;
  id: string;
}) => {
  return ChatMessageReactionCollection({
    channelId: args.channelId,
    messageId: args.messageId,
  }).doc(args.id);
};

type RefGetterArgs = Parameters<typeof refGetter>[0];

export const chatMessageReactionDb = {
  get: DbFactory.get(refGetter),
  async add(
    {
      channelId,
      messageId,
      id,
    }: { channelId: string; messageId: string; id: string },
    data: Omit<ChatMessageReaction, "createdAt">,
    dbConfig: AnyTransactionOperationConfig
  ) {
    const parentCollection = ChatMessageReactionCollection({
      messageId,
      channelId,
    });
    const baseAdd = DbFactory.add(parentCollection);
    const doc = {
      ...data,
      createdAt: Timestamp.now(),
    };
    return baseAdd(id, doc, dbConfig);
  },
  delete: async (
    args: RefGetterArgs | { doc: DocumentSnapshot<ChatMessageReaction> },
    dbConfig: AnyTransactionOperationConfig
  ) => {
    await deleteOperation(
      dbConfig,
      "doc" in args ? args.doc.ref : refGetter(args)
    );
  },
};
