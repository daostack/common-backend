import { ArgumentError, CommonError } from "../../../util/errors";
import {
  InvitationsCollection,
  InvitationTypes,
} from "./invitationsCollection";

interface GetInvitation {
  invitationId?: string;
  commonId?: string;
  userId?: string;
}

async function getInvitation(
  payload: GetInvitation,
  throws: true
): Promise<InvitationTypes | never>;
async function getInvitation(
  payload: GetInvitation,
  throws: false
): Promise<InvitationTypes | undefined>;
async function getInvitation(payload: GetInvitation, throws: boolean) {
  const { invitationId, commonId, userId } = payload;

  if (!invitationId && (!commonId || !userId))
    throw new ArgumentError("getInvitationArgs", payload);

  let invitation;

  if (invitationId)
    invitation = (await InvitationsCollection.doc(invitationId).get()).data();
  else if (commonId && userId)
    invitation = (
      await InvitationsCollection.where("inviteeId", "==", userId)
        .where("commonId", "==", commonId)
        .get()
    ).docs[0]?.data();

  if (throws === true) {
    if (invitation) return invitation as InvitationTypes;
    else throw new CommonError("Invitation not found", payload);
  }

  return invitation;
}

export { getInvitation };
