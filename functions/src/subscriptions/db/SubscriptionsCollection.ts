import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { Subscription } from '../../shared/interfaces/subscriptions/Subscription';
import { db } from '../../util';


export const SubscriptionsCollection = db.collection(COLLECTIONS.Subscriptions)
    .withConverter<Subscription>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): Subscription {
            return snapshot.data() as Subscription;
        },
        toFirestore(object: Subscription | Partial<Subscription>): FirebaseFirestore.DocumentData {
            return object;
        },
    });