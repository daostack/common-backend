import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { IPayout } from '../../../shared/interfaces/IPayout';
import { addPayout } from './addPayout';
import { getPayouts } from './getPayouts';
import { getPayout } from './getPayout';
import { updatePayout } from './updatePayout';

export const PayoutsCollection = db.collection(COLLECTIONS.Payouts)
  .withConverter<IPayout>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IPayout {
      return snapshot.data() as IPayout;
    },
    toFirestore(object: IPayout | Partial<IPayout>): FirebaseFirestore.DocumentData {
      return object;
    }
  });

export const payoutDb = {
  add: addPayout,
  update: updatePayout,
  get: getPayout,
  getMany: getPayouts
};