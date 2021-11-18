import { IBaseEntity } from '@common/types';

export interface IDeletedEntity<T = any> extends IBaseEntity {
  deletionId: string;

  entity: T;
}
