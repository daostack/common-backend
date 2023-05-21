import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { ICard } from '../../../shared/interfaces';


export const CardCollection = db.collection(COLLECTIONS.Cards)
    .withConverter<ICard>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICard {
            return snapshot.data() as ICard;
        },
        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });
