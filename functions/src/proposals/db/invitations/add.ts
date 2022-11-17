import { firestore } from 'firebase-admin';

import { BaseEntity } from '../../../shared/interfaces';
import { v4 } from 'uuid';
import { ArgumentError } from '../../../util/errors';
import { InvitationsCollection, InvitationTypes } from "./invitationsCollection"

interface AddInvitationTypes {
    invitation: Omit<InvitationTypes, keyof BaseEntity>
}

export const addInvitation = async ({ invitation }: AddInvitationTypes) => {
    if (!invitation) throw new ArgumentError('InvitationTypes', { invitation })

    const invitationDoc = {
        id: v4(),
        createdAt: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now(),
        ...invitation,
    } as InvitationTypes;

    await InvitationsCollection.doc(invitationDoc.id).set(invitationDoc)

    return invitationDoc;
};
