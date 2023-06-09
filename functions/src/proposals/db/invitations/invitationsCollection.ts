import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums';
import { CircleInvitation , CommonInvitation } from '../../../shared/interfaces';

export type InvitationTypes = CircleInvitation | CommonInvitation

export const InvitationsCollection = db.collection(COLLECTIONS.Invitations)
    .withConverter<InvitationTypes>({
        fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot<InvitationTypes>) {
            return snapshot.data();
        },

        toFirestore(object) {
            return object;
        }
    });