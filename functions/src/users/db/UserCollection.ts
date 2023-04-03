import { db } from '../../util';
import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { User } from '../../shared/interfaces/user/User';


export const UserCollection = db.collection(COLLECTIONS.Users)
    .withConverter<User>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): User {
            return snapshot.data() as User;
        },
        toFirestore(object): FirebaseFirestore.DocumentData {
            return object;
        }
    });