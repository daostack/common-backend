import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { ICard } from '../../../shared/interfaces/payments/cards/ICard';


export const CardCollection = db.collection(COLLECTIONS.Cards)
    .withConverter<ICard>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): ICard {
            return snapshot.data() as ICard;
        },
        toFirestore(object: ICard | Partial<ICard>): FirebaseFirestore.DocumentData {
            return object;
        }
    });
