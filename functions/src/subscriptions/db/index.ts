import { getSubscription } from './get';
import { updateSubscription } from './update';
import { db } from '../../util';
import { addSubscription } from './add';
import { subscriptionExists } from './exists';
import { deleteSubscription } from './delete';
import { getSubscriptions } from './getMany';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { ISubscription } from '../../shared/interfaces/subscriptions/ISubscription';

export const SubscriptionsCollection = db.collection(COLLECTIONS.Subscriptions)
  .withConverter<ISubscription>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ISubscription {
      return snapshot.data() as ISubscription;
    },
    toFirestore(object: ISubscription | Partial<ISubscription>): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const subscriptionDb = {
  add: addSubscription,
  get: getSubscription,
  getMany: getSubscriptions,
  update: updateSubscription,
  exists: subscriptionExists,
  delete: deleteSubscription,
};
