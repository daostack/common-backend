import { COMMON_STATE } from "../../enums";
import { BaseEntity } from "../BaseEntity";
import { Governance } from "../governance";
import { Common } from "./Common";

interface CommonProperties {
  id: string;
  name: string;
  state: COMMON_STATE;
  circles: Governance['circles'];
  listVisibility: Common["listVisibility"] | undefined;
  image?: string;
}

export interface CommonFlatTree extends BaseEntity, CommonProperties {
  spaces: Record<string, CommonProperties & { parentId: string }>;
}
