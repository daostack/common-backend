import { addSeller } from "./addSeller";
import { updateSeller } from "./updateSeller";
import { getSeller } from "./getSeller";
import { getSellers } from "./getSellers";

export const sellerDb = {
  get: getSeller,
  getMany: getSellers,
  add: addSeller,
  update: updateSeller,
};
