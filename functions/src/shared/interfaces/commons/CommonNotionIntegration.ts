import { BaseEntity } from "../BaseEntity";

export interface CommonNotionIntegration extends BaseEntity {
  databaseId: string;
  integrationSecret: string;
}
