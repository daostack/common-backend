import { IUnexecutedPayout } from './IUnexecutedPayout';
import { IExecutedPayout } from './IExecutedPayout';

export type IExecutablePayout = IUnexecutedPayout | IExecutedPayout;
