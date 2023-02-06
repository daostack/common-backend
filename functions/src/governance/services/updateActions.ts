import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';

export const updateActions = async (actions: Governance['actions'], governanceId: string) => {
    const updatedGovernance = await governanceDb.update(governanceId, { actions });
    return updatedGovernance
}
