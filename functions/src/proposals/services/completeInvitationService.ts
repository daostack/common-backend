import { Timestamp } from "firebase-admin/firestore";
import { addCommonMember } from "../../commons/business";
import { commonsDb } from "../../commons/db/common";
import { db } from "../../settings";
import {
  CircleInvitation,
  CommonInvitation,
  INVITATION_STATUS,
  INVITATION_TYPES,
} from "../../shared/interfaces";
import { assignCircleToMemberAction } from "../business";
import { invitationsDb } from "../db/invitations";
import { InvitationTypes } from "../db/invitations/invitationsCollection";
import { governanceDb } from "../../governance/db";

export const completeInvitationService = async (
  invitation: InvitationTypes,
  accept: boolean
) => {
  if (invitation.type === INVITATION_TYPES.INVITE_TO_CIRCLE) {
    if (accept) {
      try {
        const circleInvitation = invitation as CircleInvitation;

        await db.runTransaction(async (transaction) => {
          await assignCircleToMemberAction(
            {
              circleId: circleInvitation.circleId,
              commonId: circleInvitation.commonId,
              userId: circleInvitation.inviteeId,
            },
            transaction
          );
        });

        await invitationsDb.update(invitation.id, {
          status: INVITATION_STATUS.ACCEPTED,
          acceptedAt: Timestamp.now(),
        });
      } catch (e) {
        logger.error(
          "An error occured completing invitation, marking as expired",
          { invitation, error: e }
        );
        await invitationsDb.update(invitation.id, {
          status: INVITATION_STATUS.EXPIRED,
        });
      }
    } else {
      await invitationsDb.update(invitation.id, {
        status: INVITATION_STATUS.DECLINED,
        declinedAt: Timestamp.now(),
      });
    }
  }

  if (invitation.type === INVITATION_TYPES.INVITE_TO_COMMON) {
    if (accept) {
      try {
        const commonInvitation = invitation as CommonInvitation;

        const [common, governance] = await Promise.all([
          commonsDb.get(commonInvitation.commonId, true),
          governanceDb.get({ commonId: commonInvitation.commonId }, true),
        ]);

        await addCommonMember(
          common,
          governance,
          invitation.inviteeId,
          commonInvitation.circleIds,
          true
        );

        await invitationsDb.update(invitation.id, {
          status: INVITATION_STATUS.ACCEPTED,
          acceptedAt: Timestamp.now(),
        });
      } catch (e) {
        logger.error(
          "An error occured completing invitation, marking as expired",
          { invitation, error: e }
        );
        await invitationsDb.update(invitation.id, {
          status: INVITATION_STATUS.EXPIRED,
        });
      }
    } else {
      await invitationsDb.update(invitation.id, {
        status: INVITATION_STATUS.DECLINED,
        declinedAt: Timestamp.now(),
      });
    }
  }
};
