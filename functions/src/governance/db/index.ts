import { create } from './create';
import { get, getGovernanceTransactional } from './get';
import { updateGovernance, updateGovernanceTransactional, updateExistingGovernance } from './update';


export const governanceDb = {
    create,
    get,
    update: updateGovernance,
    updateExisting: updateExistingGovernance,
    transactional: {
        get: getGovernanceTransactional,
        update: updateGovernanceTransactional
    }
}