import { IBaseEntity } from "../../shared/interfaces/IBaseEntity";

export interface IDeletedEntity<T = any> extends IBaseEntity {
  deletionId: string;

  entity: T;
}
