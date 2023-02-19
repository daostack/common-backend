import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';

export const update = async (change: Pick<Governance, 'actions' | 'circles' | 'proposals'>, governanceId: string) => {
    // @ts-expect-error - there is an issue with the recursive partial type
    const updatedGovernance = await governanceDb.update(governanceId, change, { method: 'update' });
    return updatedGovernance
}
