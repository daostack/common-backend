import { IBaseEntity, EVENT_TYPES } from '@common/types';

export interface IEventEntity extends IBaseEntity {
  userId?: string;
  objectId?: string;

  type: EVENT_TYPES
}