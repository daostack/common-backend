import { ArgumentError, NotFoundError } from "../../../util/errors";
import { Discussion } from "../../../shared/interfaces";
import { discussionCollection } from "./discussionCollection";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../../util";

async function getDiscussion(
  discussionId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Discussion | never>;
async function getDiscussion(
  discussionId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Discussion | undefined>;
async function getDiscussion(
  discussionId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!discussionId) throw new ArgumentError("discussionId", discussionId);

  const discussionDoc = await getOperation(
    dbConfig,
    discussionCollection.doc(discussionId)
  );

  const discussion = discussionDoc?.data();
  if (throws === true && (discussion === undefined || discussion.isDeleted)) {
    throw new NotFoundError(discussionId, "discussion");
  }

  if (discussion?.isDeleted) return undefined;
  return discussion;
}

async function unsafe_getDiscussion(
  discussionId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!discussionId) throw new ArgumentError("discussionId", discussionId);

  const discussion = await whereOperation(
    dbConfig,
    discussionCollection.where("id", "==", discussionId)
  ).then((querySnapshot) => {
    if (querySnapshot.empty) return null;
    else return querySnapshot.docs[0];
  });

  if (throws === true && discussion === null) {
    throw new NotFoundError(discussionId, "discussion");
  }

  return discussion?.data();
}

export { getDiscussion, unsafe_getDiscussion };
