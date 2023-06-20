import dayjs from "dayjs";
import { Timestamp } from "firebase-admin/firestore";
import { object, string, date, InferType } from "yup";
import { commonsDb } from "../../../commons/db/common";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums";
import {
  INVITATION_STATUS,
  INVITATION_TYPES,
} from "../../../shared/interfaces";
import { createEvent } from "../../../util/db";
import { CommonError } from "../../../util/errors";
import { findGovCircleWithIndex } from "../../../util/helpers";
import { invitationsDb } from "../../db/invitations";

export const circleInvitationActionArgs = object({
  commonId: string().uuid().required(),
  circleId: string().uuid().required(),
  inviterId: string().required(),
  inviteeId: string().required(),
  expiresAt: date(),
}).noUnknown();

export type CircleInvitationActionArgs = InferType<
  typeof circleInvitationActionArgs
>;

export const inviteToCircleAction = async (
  args: CircleInvitationActionArgs
) => {
  const { commonId, circleId, inviteeId, inviterId, expiresAt } = args;

  const common = await commonsDb.get(commonId, true);

  if (!common.governanceId)
    throw new CommonError("governance not defined for common", {
      commonId: common.id,
    });

  const governance = await governanceDb.get(
    { governanceId: common.governanceId },
    true
  );

  findGovCircleWithIndex(governance.circles, circleId);

  const commonMemberInviter = await CommonMembersSubcollectionDb.get(
    { commonId, userId: inviterId },
    true
  );
  const commonMemberInvitee = await CommonMembersSubcollectionDb.get(
    { commonId, userId: inviteeId },
    true
  );

  if (
    !Object.values(commonMemberInviter.circleIds).find(
      (commonMemberCircleId) => commonMemberCircleId === circleId
    )
  )
    throw new CommonError(
      "Cannot create invite to a circle you are not assigned to",
      circleId
    );

  if (
    Object.values(commonMemberInvitee.circleIds).find(
      (commonMemberCircleId) => commonMemberCircleId === circleId
    )
  )
    throw new CommonError(
      "Cannot create invite to circle that is already assigned to member",
      {
        circleId,
        inviteeId,
      }
    );

  if (expiresAt && dayjs(expiresAt).isBefore(dayjs().add(1, "h").toDate()))
    throw new CommonError(
      "cannot create invitation with expiration less than an hour",
      { expiresAt }
    );

  const invitation = await invitationsDb.add({
    invitation: {
      ...args,
      acceptedAt: null,
      declinedAt: null,
      expiresAt: Timestamp.fromDate(expiresAt || dayjs().add(30, "d").toDate()),
      status: INVITATION_STATUS.PENDING,
      type: INVITATION_TYPES.INVITE_TO_CIRCLE,
    },
  });

  await createEvent({
    type: EVENT_TYPES.CIRCLE_INVITATION_CREATED,
    objectId: invitation.id,
    userId: inviteeId,
  });

  return invitation;
};
