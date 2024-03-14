import { COMMON_STATE } from "../../enums";
import { BaseEntity } from "../BaseEntity";

interface CommonProperties {
  id: string;
  name: string;
  state: COMMON_STATE;
  image?: string;
}

export interface CommonFlatTree extends BaseEntity, CommonProperties {
  spaces: Record<string, CommonProperties & { parentId: string }>;
}
