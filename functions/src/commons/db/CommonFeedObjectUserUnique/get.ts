import { CommonFeedObjectUserUnique } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
} from "../../../util";
import { NotFoundError } from "../../../util/errors";
import {
  CommonFeedObjectUserUniqueIndexSubcollection,
  CommonFeedObjectUserUniqueSubcollection,
} from "./CommonFeedObjectUserUniqueSubcollection";

/**
 *
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
async function get(
  id: string,
  userId: string,
  commonId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObjectUserUnique | never>;
async function get(
  id: string,
  userId: string,
  commonId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObjectUserUnique | undefined>;
async function get(
  id: string,
  userId: string,
  commonId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const uniqueKey = `${id}_${userId}`;
  const existingIndex = await getOperation(
    dbConfig,
    CommonFeedObjectUserUniqueIndexSubcollection(commonId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  let userData: CommonFeedObjectUserUnique | undefined;
  if (existingIndex) {
    userData = (
      await getOperation(
        dbConfig,
        CommonFeedObjectUserUniqueSubcollection(commonId).doc(existingIndex.id)
      )
    ).data();
  }

  if (throws === true) {
    if (userData) return userData;
    else throw new NotFoundError(id, "CommonFeedObjectUserUnique");
  }

  return userData;
}

export { get };
