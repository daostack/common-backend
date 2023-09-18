import { CommonsCollection } from "./CommonsCollection";
import { ArgumentError, NotFoundError } from "../../../util/errors";
import { Common } from "../../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  getOperation,
  whereOperation,
} from "../../../util";

async function get(
  commonId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Common | never>;
async function get(
  commonId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Common | undefined>;
async function get(
  commonId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!commonId) throw new ArgumentError("commonId", commonId);

  const common = await getOperation(dbConfig, CommonsCollection.doc(commonId));

  if (throws === true) {
    if (common.exists) return common.data() as Common;
    else throw new NotFoundError(commonId, "common");
  }

  return common?.data();
}

async function getSubcommonByCircleId(
  parentCommonId: string,
  circleId: string,
  throws: true,
  dbConfig?: DbOperationConfig
): Promise<Common | never>;
async function getSubcommonByCircleId(
  parentCommonId: string,
  circleId: string,
  throws: false,
  dbConfig?: DbOperationConfig
): Promise<Common | undefined>;
async function getSubcommonByCircleId(
  parentCommonId: string,
  circleId: string,
  throws: boolean,
  dbConfig: DbOperationConfig = { type: DbOperationType.NonAtomic }
) {
  if (!parentCommonId)
    throw new ArgumentError("parentCommonId", parentCommonId);
  if (!circleId) throw new ArgumentError("circleId", circleId);

  const common = await whereOperation(
    dbConfig,
    CommonsCollection.where(
      "directParent.commonId",
      "==",
      parentCommonId
    ).where("directParent.circleId", "==", circleId)
  );

  if (throws === true) {
    if (common.docs) return common.docs[0].data() as Common;
    else throw new NotFoundError(circleId, "Subcommon by circleId");
  }

  return common.docs[0]?.data();
}

export { get, getSubcommonByCircleId };
