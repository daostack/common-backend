import { Common } from './Common';

export interface IUpdatableCommon extends Partial<Common> {
    id: string;
}
