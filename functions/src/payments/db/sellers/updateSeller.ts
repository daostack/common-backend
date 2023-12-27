import { Timestamp } from "firebase-admin/firestore";
import { db } from "../../../settings";
import { COLLECTIONS } from "../../../shared/enums";
import { ISeller } from "../../../shared/interfaces";
import { sellerDb } from "../../db/sellers";

export const updateSeller = async (
  seller: Partial<ISeller>,
  userId: string
): Promise<Partial<ISeller>> => {
  const sellerDoc = {
    ...seller,
    updatedAt: Timestamp.now(),
  };

  logger.info("Updating seller", {
    updatedSeller: sellerDoc,
    updatedAt: sellerDoc.updatedAt,
  });

  const sellerBefore = await sellerDb.get({ userId }, true);

  await db
    .collection(COLLECTIONS.Sellers)
    .doc(sellerBefore.id)
    .update(sellerDoc);

  return sellerDoc;
};
