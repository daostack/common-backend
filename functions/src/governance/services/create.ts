import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/interfaces';
import { governanceDb } from '../db';


export const create = async (governance: Omit<Governance, keyof BaseEntity>): Promise<Governance> =>
    await governanceDb.create(governance);
