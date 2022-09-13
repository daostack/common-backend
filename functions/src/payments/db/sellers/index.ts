import { addSeller } from './addSeller';
import { updateSeller } from './updateSeller';
import { getSeller } from './getSeller';
import { getSellers } from './getSellers';
import { deleteSeller } from './deleteSeller';


export const sellerDb = {
  get: getSeller,
  getMany: getSellers,
  add: addSeller,
  update: updateSeller,
  delete: deleteSeller,
};