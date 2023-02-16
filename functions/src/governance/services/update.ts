import { governanceDb } from '../db';
import { Governance } from '../../shared/interfaces/governance/Governance';

export const update = async (change: Pick<Governance, 'actions' | 'circles' | 'proposals'>, governanceId: string) => {
    //@ts-ignore
    const updatedGovernance = await governanceDb.update(governanceId, change);
    return updatedGovernance
}
