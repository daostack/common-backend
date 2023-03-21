import * as functions from 'firebase-functions';

import { notifyData } from '../notification/notification'
import { createNotification } from '../util/db/notificationDbService';
import { eventData } from './event';
import { EVENT_TYPES } from '../shared/enums/EVENT_TYPES'
import { ProposalsCollection } from '../proposals/db/proposals/ProposalsCollection';
import { genericWhere } from '../util/db/genericWhere';
import { MemberAdmittance } from '../shared/interfaces/governance/proposals/MemberAdmittance';
import { PROPOSALS } from '../shared/enums/governance/PROPOSALS';
import { Proposal } from '../shared/interfaces/proposals/Proposal';
import { IEvent } from '../shared/interfaces/events/IEvent';
import { Timestamp } from 'firebase-admin/firestore';
import { RUNTIME_OPTIONS, regions, VPC_CONNECTOR } from '../shared/configs/RUNTIME_OPTIONS';

/**
 * COMMON_MEMBER_ADDED contains the common data and not the requestToJoin, so we
 * need to extract it fro, the common and use its id for the notification object
 * @param objectId of the event
 */
const addMemberNotification = async (event: IEvent) => {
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

const processEventObject = async (objectId: string, event: IEvent): Promise<void> => {
  const currNotifyObj = eventData[event.type];
  if (currNotifyObj) {
    const currEventObject = await currNotifyObj.eventObject(objectId);
    const userFilter = await currNotifyObj.notifyUserFilter(currEventObject);

    await createNotification({
      eventId: event.id,
      eventType: event.type,
      eventObjectId: objectId,
      userFilter,
      createdAt: Timestamp.now(),
      seen: [],
    });
  }
}

const processEvent = async (event: IEvent): Promise<void> => {
  // Create Notification object based on event
  if (event.type in notifyData) {
    const { objectIds } = event;
    const objectId = await addMemberNotification(event);

    if (objectIds) await Promise.all(objectIds.map(async (objectId: string) => await processEventObject(objectId, event)))
    else if (objectId) await processEventObject(objectId, event);
  }
};

exports.commonEventListeners = functions.region(...regions)
  .runWith({ ...RUNTIME_OPTIONS, ...VPC_CONNECTOR })
  .firestore
  .document('/event/{id}')
  .onCreate(async (snap) => {
    await processEvent(snap.data() as IEvent)
  });
