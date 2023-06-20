import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { discussionMessageCollection } from "./index";
import { DiscussionMessage, BaseEntity } from "../../../shared/interfaces";
import type { Except } from "type-fest";

// eslint-disable-next-line @typescript-eslint/ban-types
export const addDiscussionMessage = async (
  discussionMessage: Except<DiscussionMessage, keyof Omit<BaseEntity, "id">>
) => {
  const id = discussionMessage.id ?? v4();

  const discussionMessageDoc: DiscussionMessage = {
    ...discussionMessage,
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await discussionMessageCollection.doc(id).set(discussionMessageDoc);

  return discussionMessageDoc;
};
