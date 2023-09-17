import { CommonFeedObjectUserUnique } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  whereOperation,
} from "../../../util";
import { NotFoundError } from "../../../util/errors";
import { CommonFeedObjectUserUniqueSubcollection } from "./CommonFeedObjectUserUniqueSubcollection";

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
  const uniqueFeedObjects =
    (
      await whereOperation(
        dbConfig,
        CommonFeedObjectUserUniqueSubcollection(commonId)
          .where("feedObjectId", "==", id)
          .where("userId", "==", userId)
      )
    ).docs || [];

  if (throws === true) {
    if (uniqueFeedObjects[0])
      return uniqueFeedObjects[0].data() as CommonFeedObjectUserUnique;
    else throw new NotFoundError(id, "CommonFeedObjectUserUnique");
  }

  return uniqueFeedObjects[0]?.data();
}

export { get };
