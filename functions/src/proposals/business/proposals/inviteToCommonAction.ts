import dayjs from "dayjs";
import { Timestamp } from 'firebase-admin/firestore';
import { object, string, date, InferType, array } from "yup";
import { isCommonMember } from "../../../commons/business";
import { commonsDb } from "../../../commons/db";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { EVENT_TYPES } from "../../../shared/enums/EVENT_TYPES";
import { ACTIONS } from "../../../shared/enums/governance/ACTIONS";
import { CommonInvitation } from "../../../shared/interfaces/invitations/CommonInvitation";
import { INVITATION_STATUS, INVITATION_TYPES } from "../../../shared/interfaces/invitations/Invitation";
import { hasPermission } from "../../../users/business";
import { createEvent } from "../../../util/db/eventDbService";
import { CommonError } from "../../../util/errors";
import { invitationsDb } from "../../db/invitations";

export const commonInvitationActionArgs = object({
    commonId: string().uuid().required(),
    inviterId: string().required(),
    inviteeId: string().required(),
    circleIds: array().of(string().uuid().required()).min(1).required(),
    expiresAt: date()
}).noUnknown()

export type CommonInvitationActionArgs = InferType<typeof commonInvitationActionArgs>

export const inviteToCommonAction = async (args: CommonInvitationActionArgs) => {
    const { commonId, circleIds, inviteeId, inviterId, expiresAt } = args;

    await commonsDb.get(commonId, true)

    const governance = await governanceDb.get({ commonId }, true)

    const commonMemberInviter = await CommonMembersSubcollectionDb.get({ commonId, userId: inviterId }, true)

    hasPermission({ commonMember: commonMemberInviter, key: ACTIONS.INVITE_TO_COMMON }, true)

    if (await isCommonMember(commonId, inviteeId, false)) throw new CommonError("Cannot invite a user that is already a common member to common", { commonId, userId: inviteeId })

    const circleIdsInGovernance = new Set(Object.values(governance.circles).map(circle => circle.id));

    const circleIdsInviter = new Set(Object.values(commonMemberInviter.circles.map))

    const circleIdsSet = new Set(circleIds);

    circleIdsSet.forEach(circleId => {
        if (!circleIdsInGovernance.has(circleId)) throw new CommonError("circle not defined in governance", { circleId })
        if (!circleIdsInviter.has(circleId)) throw new CommonError("Inviter is not a part of circle", { circleId })
    })

    if (expiresAt && dayjs(expiresAt).isBefore(dayjs().add(1, 'h').toDate())) throw new CommonError("cannot create invitation with expiration less than an hour", { expiresAt })

    const invitation = await invitationsDb.add({
        invitation: {
            ...args,
            acceptedAt: null,
            declinedAt: null,
            circleIds,
            expiresAt: Timestamp.fromDate(expiresAt || dayjs().add(30, 'd').toDate()),
            status: INVITATION_STATUS.PENDING,
            type: INVITATION_TYPES.INVITE_TO_COMMON
        } as CommonInvitation
    })

    await createEvent({
        type: EVENT_TYPES.CIRCLE_INVITATION_CREATED,
        objectId: invitation.id,
        userId: inviteeId
    })

    return invitation;
}
