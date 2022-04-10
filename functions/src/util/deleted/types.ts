import { BaseEntity } from '../../shared/interfaces/BaseEntity';

export interface IDeletedEntity<T = any> extends BaseEntity {
  deletionId: string;

  entity: T;
}
