import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums';
import { User } from '../../shared/interfaces';


export const UserCollection = db.collection(COLLECTIONS.Users)
    .withConverter<User>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): User {
            return snapshot.data() as User;
        },
        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });