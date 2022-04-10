
import { ACTIONS } from "../../enums/governance/ACTIONS"
import { BaseEntity } from '../BaseEntity';
import { Proposals } from "./proposals";
import { Circles } from "./Circles";
import { Consequences } from "./Consequences";
import { UnstructuredRules } from './UnstructuredRules';

export interface Governance extends BaseEntity {
    actions: Partial<{ [key in ACTIONS]: { cost: number } }>,
    proposals: Partial<Proposals>,
    circles: Circles,
    tokenPool: number,
    unstructuredRules: UnstructuredRules,
    consequences: Partial<Consequences>,
    readonly commonId: string
}
