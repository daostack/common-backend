import { IBaseEntity } from "./IBaseEntity";
import { IUpdatableCommon } from "./IUpdatableCommon";

export interface ICommonEditHistory extends IBaseEntity {
  commonId: string;
  changedBy: string;
  originalDocument: IUpdatableCommon;
  newDocument: IUpdatableCommon;
}
