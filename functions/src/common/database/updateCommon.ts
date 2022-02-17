import { firestore } from "firebase-admin";

import { IUpdatableCommon } from "../../shared/interfaces/IUpdatableCommon";
import { CommonsCollection } from "./index";

/**
 * Updates the common in the backing store
 *
 * @param common - The updated common
 */
export const updateCommon = async (
  common: IUpdatableCommon
): Promise<IUpdatableCommon> => {
  if (typeof common.balance === "number") {
    logger.warn("Only FieldIncrement is allowed for balance update", {
      common,
    });

    delete common.balance;
  }

  const commonEntity: IUpdatableCommon = {
    ...common,

    updatedAt: firestore.Timestamp.now(),
  };

  await CommonsCollection.doc(commonEntity.id).update(commonEntity);

  return commonEntity;
};
