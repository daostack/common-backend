import { IBaseEntity } from '../util/types';
import { IUpdatableCommon } from '../shared/interfaces/IUpdatableCommon';

export interface ICommonEditHistory extends IBaseEntity {
	commonId: string,
	changedBy: string,
	originalDocument: IUpdatableCommon,
	newDocument: IUpdatableCommon,
}
