import { BaseEntity } from "../BaseEntity";

interface CommonProperties {
  id: string;
  name: string;
  image?: string;
}

export interface CommonFlatTree extends BaseEntity, CommonProperties {
  spaces: Record<string, CommonProperties & { parentId: string }>;
}
