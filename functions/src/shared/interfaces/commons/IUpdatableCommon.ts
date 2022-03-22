import { ICommon } from './ICommon';

export interface IUpdatableCommon extends Partial<ICommon> {
    id: string;
}
