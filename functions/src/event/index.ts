import * as functions from 'firebase-functions';

import { notifyData } from '../notification/notification'
import { createNotification } from '../util/db/notificationDbService';
import { eventData } from './event';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES'
import { ProposalsCollection } from '../proposals/db';
import { IEventModel } from '../shared/interfaces/events/IEventModel';
import { genericWhere } from '../util/db/genericWhere';
import { MemberAdmittance } from '../shared/interfaces/governance/proposals/MemberAdmittance';
import { PROPOSALS } from '../shared/enums/governance/PROPOSALS';
import { Proposal } from '../shared/interfaces/proposals/Proposal';

/**
 * COMMON_MEMBER_ADDED contains the common data and not the requestToJoin, so we
 * need to extract it fro, the common and use its id for the notification object
 * @param objectId of the event
 */
const addMemberNotification = async (event): Promise<string> => {
  if (event.type === EVENT_TYPES.COMMON_MEMBER_ADDED) {
    const memberAdmittance =
      await genericWhere<Proposal>(ProposalsCollection,
        {
          type: PROPOSALS.MEMBER_ADMITTANCE,
          data: {
            args: { commonId: event.objectId, proposerId: event.userId }
          }
        }) as MemberAdmittance[]



    return memberAdmittance[0]?.id;
  }

  return event.objectId;
};

const processEventObject = async (objectId: string, event: IEventModel): Promise<void> => {
  const currNotifyObj = eventData[event.type];
  const currEventObject = await currNotifyObj.eventObject(objectId);
  const userFilter = await currNotifyObj.notifyUserFilter(currEventObject);

  await createNotification({
    eventId: event.id,
    eventType: event.type,
    eventObjectId: objectId,
    userFilter,
    createdAt: new Date(),
    seen: false,
  });

  return;
}

const processEvent = async (event: IEventModel): Promise<void> => {
  // Create Notification object based on event
  if (event.type in notifyData) {
    const { objectIds } = event;
    const objectId = await addMemberNotification(event);

    switch (true) {
      case !!objectIds:
        await Promise.all(
          objectIds.map(async objectId => await processEventObject(objectId, event))
        );

        return;
      case !!objectId:
        await processEventObject(objectId, event);

        return;
      default:
        return;
    }
  }
};

exports.commonEventListeners = functions
  .firestore
  .document('/event/{id}')
  .onCreate(async (snap) => {
    await processEvent(snap.data() as IEventModel)
  });
