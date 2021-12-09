import * as functions from 'firebase-functions';

import { COLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { IEvent } from '../../shared/interfaces/IEvent';
import { addPermission } from '../../permissions/business';
import { EVENT_TYPES } from '../../shared/enums/EVENT_TYPES';
import { PERMISSION } from '../../shared/enums/PERMISSION';

export const onCommonCreated = functions.firestore
  .document(`/${COLLECTIONS.Events}/{id}`)
  .onCreate(async (eventSnap) => {
    const event = eventSnap.data() as IEvent;
    
    if (event.type === EVENT_TYPES.COMMON_CREATED) {
      
      await addPermission({
         commonId: event.objectId,
         userId: event.userId,
         role: PERMISSION.founder,
         requestByUserId: event.userId
      });    
    }
  });
