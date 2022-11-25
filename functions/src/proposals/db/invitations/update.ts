import { Timestamp } from 'firebase-admin/firestore';

import { Invitation } from '../../../shared/interfaces/invitations/Invitation';
import { getInvitation } from './get';
import { InvitationsCollection } from './invitationsCollection';
import { RecursivePartial } from '../../../shared/utils/RecursivePartial';


type UpdatableInvitationFields = RecursivePartial<Pick<Invitation, 'acceptedAt' | 'status' | 'declinedAt'>>


export const updateInvitation = async (invitationId: string, InvitationUpdate: UpdatableInvitationFields) => {
    await getInvitation({ invitationId }, true);

    const InvitationDoc = { ...InvitationUpdate, updatedAt: Timestamp.now(), };

    await InvitationsCollection.doc(invitationId).set(InvitationDoc as Invitation, { merge: true });

    return InvitationDoc;
};
