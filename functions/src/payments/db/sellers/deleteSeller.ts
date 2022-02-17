import { v4 } from "uuid";
import { CommonError } from "../../../util/errors";
import { deletedDb } from "../../../util/deleted/database";
import { IDeletedEntity } from "../../../util/deleted/types";
import { ISeller } from "../../../shared/interfaces/payments/payme/ISeller";
import { getSeller } from "./getSeller";
import { SellersCollection } from "./index";

export const deleteSeller = async (
  userId: string,
  deletionId = v4()
): Promise<IDeletedEntity<ISeller>> => {
  const latestSellerSnapshot = await getSeller({ userId }, false);

  if (!latestSellerSnapshot) {
    logger.notice(
      `Cannot delete seller with ID ${userId} cause it does not exist`
    );

    return null;
  }

  logger.notice(`Deleting seller with ID ${userId}`, {
    snapshot: latestSellerSnapshot,
  });

  // Delete the seller
  try {
    const res = await SellersCollection.where("userId", "==", userId).get();
    await res.docs[0].ref.delete();
  } catch (e) {
    throw new CommonError("Could not delete Seller", e);
  }

  logger.debug("Seller was successfully deleted. Creating deleted entity", {
    seller: latestSellerSnapshot,
  });

  // Save the deleted entity
  return deletedDb.add<ISeller>(latestSellerSnapshot, deletionId);
};
