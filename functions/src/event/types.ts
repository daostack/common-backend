import { IBaseEntity } from '../util/types';
import { EVENT_TYPES } from './event';

export interface IEventEntity extends IBaseEntity {
  userId?: string;
  objectId?: string;

  type: EVENT_TYPES
}

export interface IRefundEvent extends IEventEntity {
  userId?: string;
  objectId?: string;
  type: EVENT_TYPES.FUNDING_REQUEST_EXECUTED;
}
