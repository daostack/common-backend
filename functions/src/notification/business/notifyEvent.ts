import { ProposalsCollection } from "../../proposals/db/proposals/ProposalsCollection";
import { EVENT_TYPES, PROPOSALS } from "../../shared/enums";
import { IEvent, Proposal, MemberAdmittance } from "../../shared/interfaces";
import { genericWhere } from "../../util";
import { eventToEmailDefinitions } from "./eventToEmailDefinitions";
import { processEventForNotification } from "./processEventForNotification";

/**
 * COMMON_MEMBER_ADDED contains the common data and not the requestToJoin, so we
 * need to extract it fro, the common and use its id for the notification object
 * @param objectId of the event
 */
const addMemberNotification = async (event: IEvent) => {
  if (event.type === EVENT_TYPES.COMMON_MEMBER_ADDED) {
    const memberAdmittance = (await genericWhere<Proposal>(
      ProposalsCollection,
      {
        type: PROPOSALS.MEMBER_ADMITTANCE,
        data: {
          args: { commonId: event.objectId, proposerId: event.userId },
        },
      }
    )) as MemberAdmittance[];

    return memberAdmittance[0]?.id;
  }

  return event.objectId;
};

export const notifyEvent = async (event: IEvent) => {
  if (event.type in eventToEmailDefinitions) {
    const { objectIds } = event;
    const objectId = await addMemberNotification(event);

    if (objectIds) {
      await Promise.all(
        objectIds.map(
          async (objectId: string) =>
            await processEventForNotification(objectId, event)
        )
      );
    } else if (objectId) {
      await processEventForNotification(objectId, event);
    }
  }
};
