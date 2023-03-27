import * as functions from 'firebase-functions';
import { Timestamp } from 'firebase-admin/firestore';

import { notifyData } from '../notification/notification'
import { createNotification, genericWhere } from '../util';
import { eventData } from './event';
import { ProposalsCollection } from '../proposals/db/proposals/ProposalsCollection';
import { IEvent, Proposal, PROPOSALS, RUNTIME_OPTIONS, MemberAdmittance, EVENT_TYPES } from '../shared';
import { runWithTransactionManager, TransactionManager } from '../util/dbutils/TransactionManager';

/**
 * COMMON_MEMBER_ADDED contains the common data and not the requestToJoin, so we
 * need to extract it fro, the common and use its id for the notification object
 * @param objectId of the event
 */
const addMemberNotification = async (event: IEvent, manager: TransactionManager) => {
  if (event.type === EVENT_TYPES.COMMON_MEMBER_ADDED) {
    const memberAdmittance =
      await genericWhere<Proposal>(ProposalsCollection,
        {
          type: PROPOSALS.MEMBER_ADMITTANCE,
          data: {
            args: { commonId: event.objectId, proposerId: event.userId }
          }
        },
        {
          transaction: manager.transaction
        }) as MemberAdmittance[]

    return memberAdmittance[0]?.id;
  }

  return event.objectId;
};

const processEventObject = async (objectId: string, event: IEvent, manager: TransactionManager): Promise<void> => {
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
    }, manager);
  }
}

const processEvent = async (event: IEvent, manager: TransactionManager): Promise<void> => {
  // Create Notification object based on event
  if (event.type in notifyData) {
    const { objectIds } = event;
    const objectId = await addMemberNotification(event, manager);

    if (objectIds) await Promise.all(objectIds.map(async (objectId: string) => await processEventObject(objectId, event, manager)))
    else if (objectId) await processEventObject(objectId, event, manager);
  }
};

exports.commonEventListeners = functions
  .runWith({ ...RUNTIME_OPTIONS })
  .firestore
  .document('/event/{id}')
  .onCreate(async (snap) => {
    await runWithTransactionManager(async (_dum, manager) => {
      await processEvent(snap.data() as IEvent, manager)
    }, undefined)
    
  });
