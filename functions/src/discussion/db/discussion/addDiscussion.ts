import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";

import { Discussion } from "../../../shared/interfaces";
import {
  SharedOmit,
  OmittedDiscussionCreationProperties,
} from "../../../shared/types";
import { discussionCollection } from "./discussionCollection";
import { DbOperationConfig, setOperation } from "../../../util";

/**
 * Add the id to the passed discussion object and
 * saves it to the database
 *
 * @param discussion - The discussion that we want to save
 */

export const addDiscussion = async (
  discussion: SharedOmit<Discussion, OmittedDiscussionCreationProperties>,
  dbConfig?: DbOperationConfig
): Promise<Discussion> => {
  const discussionDoc: Discussion = {
    id: v4(),
    createdAt: Timestamp.fromDate(new Date()),
    updatedAt: Timestamp.fromDate(new Date()),
    isDeleted: false,
    lastMessage: Timestamp.fromDate(new Date()),
    messageCount: 0,
    followers: [],
    linkedCommonIds: [],
    ...discussion,
  };

  await setOperation(
    dbConfig,
    discussionCollection.doc(discussionDoc.id),
    discussionDoc
  );

  return discussionDoc;
};
