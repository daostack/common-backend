
import { ACTIONS } from "../../enums/governance/ACTIONS"
import { BaseEntity } from '../BaseEntity';
import { Proposals } from "./proposals";
import { Circles } from "./Circles";
import { UnstructuredRules } from './UnstructuredRules';

export interface Governance extends BaseEntity {
    actions: Partial<{ [key in ACTIONS]: boolean }>,
    proposals: Partial<Proposals>,
    circles: Circles,
    unstructuredRules: UnstructuredRules,
    readonly commonId: string
}

export interface GovernanceUpdate {
	unstructuredRules: UnstructuredRules,
	userId: string;
	readonly commonId: string;

}
