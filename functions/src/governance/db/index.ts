import { create } from './create';
import { get, getGovernanceTransactional } from './get';
import { updateGovernance, updateGovernanceTransactional } from './update';


export const governanceDb = {
    create,
    get,
    update: updateGovernance,
    transactional: {
        get: getGovernanceTransactional,
        update: updateGovernanceTransactional
    }
}