import { IEvent } from '../../shared/interfaces';
import { COLLECTIONS } from '../../shared/enums';
import { db } from '../../util';


export const EventsCollection = db.collection(COLLECTIONS.Events)
    .withConverter<IEvent>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IEvent {
            return snapshot.data() as IEvent;
        },
        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });