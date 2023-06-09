import { ISeller } from "../../../shared/interfaces";
import { ArgumentError, CommonError } from "../../../util/errors";

import { SellersCollection } from "./SellersCollection";

interface IGetSellerArgs {
  userId?: string;
  sellerId?: string;
}

async function getSeller(
  payload: IGetSellerArgs,
  throws: true
): Promise<ISeller | never>;
async function getSeller(
  payload: IGetSellerArgs,
  throws: false
): Promise<ISeller | undefined>;
async function getSeller(payload: IGetSellerArgs, throws: boolean) {
  const { userId, sellerId } = payload;

  if (!userId && !sellerId) {
    throw new ArgumentError("Missing args (getSeller)", { userId, sellerId });
  }

  let seller;

  if (sellerId) seller = (await SellersCollection.doc(sellerId).get())?.data();
  else
    seller = (
      await SellersCollection.where("userId", "==", userId).get()
    ).docs[0]?.data();

  if (throws === true) {
    if (seller) return seller as ISeller;
    else throw new CommonError("Seller not found", payload);
  }

  return seller;
}

export { getSeller };
