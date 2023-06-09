import { COLLECTIONS } from '../../shared/enums';
import { Subscription } from '../../shared/interfaces';
import { db } from '../../util';


export const SubscriptionsCollection = db.collection(COLLECTIONS.Subscriptions)
    .withConverter<Subscription>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Subscription {
            return snapshot.data() as Subscription;
        },
        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        },
    });