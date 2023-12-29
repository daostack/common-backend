import { CommonFeedObject, FeedObjectTypes } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../../util";
import { NotFoundError } from "../../../util/errors";
import { CommonFeedSubcollection } from "./CommonFeedSubcollection";

/**
 *
 * @param id the id of the object type - the `data.id` not the id of the feed object
 */
type GetArgs = {
  id: string;
  commonId: string;
  type?: FeedObjectTypes;
};
async function get(
  args: GetArgs,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | never>;
async function get(
  args: GetArgs,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | undefined>;
async function get(
  args: GetArgs,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  const { id, commonId, type } = args;
  if (!id) return undefined;
  if (!commonId) return undefined;

  let query = CommonFeedSubcollection(commonId)
    .where("data.id", "==", id)
    .where("isDeleted", "==", false);

  if (type) {
    query = query.where("data.type", "==", type);
  }

  const commonFeedObject = (await whereOperation(dbConfig, query)).docs || [];

  if (throws === true) {
    if (commonFeedObject[0])
      return commonFeedObject[0].data() as CommonFeedObject;
    else throw new NotFoundError(id, "CommonFeedObject");
  }

  return commonFeedObject[0]?.data();
}

/**
 *
 * @param getByObjectId the id of the doc type - the id of the feed object
 */
async function getByObjectId(
  id: string,
  commonId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | never>;
async function getByObjectId(
  id: string,
  commonId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | undefined>;
async function getByObjectId(
  id: string,
  commonId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!id) return undefined;
  if (!commonId) return undefined;

  const commonFeedObjectSnap = await getOperation(
    dbConfig,
    CommonFeedSubcollection(commonId).doc(id)
  );

  const commonFeedObject = commonFeedObjectSnap.data();

  if (!commonFeedObject || commonFeedObject.isDeleted) {
    if (throws === true)
      throw new NotFoundError(
        `id: ${id}, common id: ${commonId}`,
        "CommonFeedObject"
      );
    return undefined;
  }

  return commonFeedObject;
}

async function unsafe_getByObjectId(
  id: string,
  commonId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | never>;
async function unsafe_getByObjectId(
  id: string,
  commonId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<CommonFeedObject | undefined>;
async function unsafe_getByObjectId(
  id: string,
  commonId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!id) return undefined;
  if (!commonId) return undefined;

  const commonFeedObjectSnap = await getOperation(
    dbConfig,
    CommonFeedSubcollection(commonId).doc(id)
  );

  if (!commonFeedObjectSnap.exists) {
    if (throws === true) throw new NotFoundError(id, "CommonFeedObject");
    return undefined;
  }

  return commonFeedObjectSnap.data();
}

export { get, getByObjectId, unsafe_getByObjectId };
