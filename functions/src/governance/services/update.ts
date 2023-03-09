import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';

export const update = async (change: Pick<Governance, 'actions' | 'circles' | 'proposals'>, governanceId: string) => {
    const updatedGovernance = await governanceDb.updateExisting(governanceId, change);
    return updatedGovernance
}
