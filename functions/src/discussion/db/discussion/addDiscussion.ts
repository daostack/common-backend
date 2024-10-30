import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { Discussion } from "../../../shared/interfaces";
import {
  SharedOmit,
  OmittedDiscussionCreationProperties,
} from "../../../shared/types";
import { discussionCollection } from "./discussionCollection";
import {
  ArgumentError,
  getOperation,
  setOperation,
  AnyTransactionOperationConfig,
} from "../../../util";

/**
 * Add the id to the passed discussion object and
 * saves it to the database
 *
 * @param discussion - The discussion that we want to save
 */

export const addDiscussion = async (
  discussion: SharedOmit<Discussion, OmittedDiscussionCreationProperties> & {
    id?: string;
  },
  dbConfig: AnyTransactionOperationConfig
): Promise<Discussion> => {
  const { id: providedId, ...discussionWithoutId } = discussion;
  const discussionDoc: Discussion = {
    ...discussionWithoutId,
    id: providedId || v4(),
    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date()),
    isDeleted: false,
    lastMessage: Timestamp.fromDate(new Date()),
    messageCount: 0,
    followers: [],
    linkedCommonIds: [],
  };

  // Check if the discussion with the given id already exists
  if (providedId) {
    const existingDiscussion = await getOperation(
      dbConfig,
      discussionCollection.doc(providedId)
    );
    if (existingDiscussion.exists) {
      throw new ArgumentError("id", providedId);
    }
  }

  await setOperation(
    dbConfig,
    discussionCollection.doc(discussionDoc.id),
    discussionDoc
  );

  return discussionDoc;
};
