
import { ACTIONS } from "../../enums/governance/ACTIONS"
import { IBaseEntity } from '../IBaseEntity';
import { Proposals } from "./proposals";
import { Circles } from "./Circles";
import { Consequences } from "./Consequences";
import { UnstructuredRules } from './UnstructuredRules';

export interface Governance extends IBaseEntity {
    actions: Partial<{ [key in ACTIONS]: { cost: number } }>,
    proposals: Partial<Proposals>,
    circles: Circles,
    tokenPool: number,
    unstructuredRules: UnstructuredRules,
    consequences: Partial<Consequences>,
    commonId: Readonly<string>
}
