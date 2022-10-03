import { create } from './create';
import { get, getGovernanceTransactional } from './get';
import { updateGovernance, updateGovernanceTransactional } from './update';
import { updateRules } from './updateRules';


export const governanceDb = {
    create,
    get,
    update: updateGovernance,
    updateRules,
    transactional: {
        get: getGovernanceTransactional,
        update: updateGovernanceTransactional
    }
}