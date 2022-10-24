import { governanceDb } from '../db';
import { UnstructuredRule } from '../../shared/interfaces/governance/UnstructuredRules';


export const updateRules = async (unstructuredRules: UnstructuredRule[], governanceId: string) => {

    const updatedGovernance = await governanceDb.update(governanceId, { unstructuredRules });

    return updatedGovernance
}
