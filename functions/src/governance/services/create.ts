import { Governance } from '../../shared/interfaces/governance/Governance';
import { GovernanceDb } from '../db';


export const create = async (governance: Governance): Promise<Governance> =>
    await GovernanceDb.create(governance);
