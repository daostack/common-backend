import { v4 } from "uuid";
import { Timestamp } from "firebase-admin/firestore";
import {
  BaseEntity,
  CommonFeedObjectUserUnique,
} from "../../../shared/interfaces";
import {
  CommonFeedObjectUserUniqueSubcollection,
  CommonFeedObjectUserUniqueIndexSubcollection,
} from "./CommonFeedObjectUserUniqueSubcollection";
import {
  AlreadyExistsError,
  AnyTransactionOperationConfig,
  ArgumentError,
  getOperation,
  setOperation,
} from "../../../util";

export const add = async (
  commonFeedObjectUserUnique: Omit<
    CommonFeedObjectUserUnique,
    "commonId" | keyof Omit<BaseEntity, "createdAt">
  > & {
    id?: string;
  },
  commonId: string,
  dbConfig: AnyTransactionOperationConfig
) => {
  if (!commonFeedObjectUserUnique.userId) {
    throw new ArgumentError("userId", commonFeedObjectUserUnique.userId);
  }
  const uniqueKey = `${commonFeedObjectUserUnique.feedObjectId}_${commonFeedObjectUserUnique.userId}`;

  const existingIndex = await getOperation(
    dbConfig,
    CommonFeedObjectUserUniqueIndexSubcollection(commonId).doc(uniqueKey)
  ).then((snapshot) => snapshot.data());

  if (existingIndex) {
    throw new AlreadyExistsError("CommonFeedObjectUserUnique");
  }

  const docId = commonFeedObjectUserUnique.id ?? v4();
  const commonFeedObjectUserUniqueDoc: CommonFeedObjectUserUnique = {
    ...commonFeedObjectUserUnique,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    id: docId,
    commonId,
  };

  await setOperation(
    dbConfig,
    CommonFeedObjectUserUniqueIndexSubcollection(commonId).doc(uniqueKey),
    {
      id: docId,
    }
  );
  await setOperation(
    dbConfig,
    CommonFeedObjectUserUniqueSubcollection(commonId).doc(docId),
    commonFeedObjectUserUniqueDoc
  );

  return commonFeedObjectUserUniqueDoc;
};
