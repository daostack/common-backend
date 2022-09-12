import { getSubscription } from './get';
import { updateSubscription } from './update';
import { db } from '../../util';
import { addSubscription } from './add';
import { subscriptionExists } from './exists';
import { deleteSubscription } from './delete';
import { getSubscriptions } from './getMany';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';

export const SubscriptionsCollection = db.collection(COLLECTIONS.Subscriptions)
  .withConverter<Subscription>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Subscription {
      return snapshot.data() as Subscription;
    },
    toFirestore(object: Subscription | Partial<Subscription>): FirebaseFirestore.DocumentData {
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
