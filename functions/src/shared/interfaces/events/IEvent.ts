import { IBaseEntity } from '../IBaseEntity';
import { EVENT_TYPES } from '../../enums/EVENT_TYPES';

export interface IEvent extends IBaseEntity {
  userId?: string;

  objectId?: string;
  objectIds?: string[];

  type: EVENT_TYPES
}
