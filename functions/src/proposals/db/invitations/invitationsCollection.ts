import { db } from '../../../util';
import { COLLECTIONS } from '../../../shared/enums/COLLECTIONS';
import { CircleInvitation } from '../../../shared/interfaces/invitations/CircleInvitation';
import { CommonInvitation } from '../../../shared/interfaces/invitations/CommonInvitation';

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