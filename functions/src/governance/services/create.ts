import { Governance } from '../../shared/interfaces/governance/Governance';
import { BaseEntity } from '../../shared/types/BaseEntity';
import { governanceDb } from '../db';


export const create = async (governance: Omit<Governance, BaseEntity>): Promise<Governance> =>
    await governanceDb.create(governance);
