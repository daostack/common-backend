import { DocumentSnapshot, Timestamp } from "firebase-admin/firestore";
import {
  AnyTransactionOperationConfig,
  DbFactory,
  deleteOperation,
} from "../../../util";
import { DiscussionMessageReaction } from "../../../shared/interfaces";
import { DiscussionMessageReactionCollection } from "./collection";

const refGetter = (args: { messageId: string; id: string }) => {
  return DiscussionMessageReactionCollection(args.messageId).doc(args.id);
};

type RefGetterArgs = Parameters<typeof refGetter>[0];

export const discussionMessageReactionDb = {
  get: DbFactory.get(refGetter),
  async add(
    { messageId, id }: { messageId: string; id: string },
    data: Omit<DiscussionMessageReaction, "createdAt">,
    dbConfig: AnyTransactionOperationConfig
  ) {
    const parentCollection = DiscussionMessageReactionCollection(messageId);
    const baseAdd = DbFactory.add(parentCollection);
    const doc = {
      ...data,
      createdAt: Timestamp.now(),
    };
    return baseAdd(id, doc, dbConfig);
  },
  delete: async (
    args: RefGetterArgs | { doc: DocumentSnapshot<DiscussionMessageReaction> },
    dbConfig: AnyTransactionOperationConfig
  ) => {
    await deleteOperation(
      dbConfig,
      "doc" in args ? args.doc.ref : refGetter(args)
    );
  },
};
