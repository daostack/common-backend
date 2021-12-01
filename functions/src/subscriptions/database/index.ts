import { getSubscription } from './getSubscription';
import { updateSubscription } from './updateSubscription';
import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { addSubscription } from './addSubscription';
import { subscriptionExists } from './subscriptionExists';
import { deleteSubscription } from './deleteSubscription';
import { ISubscription } from '../../shared/interfaces/ISubscription';
import { getSubscriptions } from './getSubscriptions';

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