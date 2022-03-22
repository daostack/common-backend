import { Governance } from '../../shared/interfaces/governance/Governance';
import { GovernanceDb } from '../db';


export const create = async (details: Governance): Promise<Governance> =>
    await GovernanceDb.create(details);
