import { BaseEntity } from "../BaseEntity";

export interface CommonNotionIntegrationSecret extends BaseEntity {
  token: string;
}
