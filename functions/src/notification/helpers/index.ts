import { env } from "../../shared/configs/env";

export const testFlag = (): string =>
  env.environment === "staging" || env.environment === "dev" ? "[TEST] " : "";
