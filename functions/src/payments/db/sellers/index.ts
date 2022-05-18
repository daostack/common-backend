import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ISeller } from '../../../shared/interfaces/payments/payme/ISeller';
import { addSeller } from './addSeller';
import { updateSeller } from './updateSeller';
import { getSeller } from './getSeller';
import { getSellers } from './getSellers';
import { deleteSeller } from './deleteSeller';

export const SellersCollection = db.collection(COLLECTIONS.Sellers)
  .withConverter<ISeller>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ISeller {
      return snapshot.data() as ISeller;
    },

    toFirestore(object: ISeller | Partial<ISeller>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const sellerDb = {
  get: getSeller,
  getMany: getSellers,
  add: addSeller,
  update: updateSeller,
  delete: deleteSeller,
};