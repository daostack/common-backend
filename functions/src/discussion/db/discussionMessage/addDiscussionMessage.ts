import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { discussionMessageCollection } from "./index";
import {
  DiscussionMessage,
  BaseEntity,
  DiscussionMessageOwnerType,
} from "../../../shared/interfaces";
import type { Except } from "type-fest";
import {
  DbOperationConfig,
  DbOperationType,
  createEvent,
  setOperation,
} from "../../../util";
import { EVENT_TYPES } from "../../../shared/enums";

// eslint-disable-next-line @typescript-eslint/ban-types
export const addDiscussionMessage = async (
  discussionMessage: Except<DiscussionMessage, keyof Omit<BaseEntity, "id">>,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) => {
  const id = discussionMessage.id ?? v4();

  const discussionMessageDoc: DiscussionMessage = {
    ...discussionMessage,
    id,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setOperation(
    dbConfig,
    discussionMessageCollection.doc(id),
    discussionMessageDoc
  );

  await createEvent(
    {
      userId:
        discussionMessage.ownerType === DiscussionMessageOwnerType.User
          ? discussionMessage.ownerId
          : undefined,
      objectId: id,
      type: EVENT_TYPES.MESSAGE_CREATED,
    },
    dbConfig
  );

  return discussionMessageDoc;
};
