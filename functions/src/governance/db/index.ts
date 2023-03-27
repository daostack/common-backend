import { create } from './create';
import { get } from './get';
import { updateGovernance } from './update';


export const governanceDb = {
    create,
    get,
    update: updateGovernance
}