import { ACTIONS } from "../../enums";
import { BaseEntity } from "../BaseEntity";
import { Proposals } from "./proposals";
import { Circles } from "./Circles";
import { UnstructuredRule } from "./UnstructuredRules";

export interface Governance extends BaseEntity {
  actions: Partial<{ [key in ACTIONS]: boolean }>;
  proposals: Partial<Proposals>;
  circles: Circles;
  discussions: {
    defaultVisibility: number;
  };
  unstructuredRules: UnstructuredRule[];
  readonly commonId: string;
}
