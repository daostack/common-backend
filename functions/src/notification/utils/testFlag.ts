import { env } from "../../shared/configs";
import { ENVIRONMENTS } from "../../shared/enums";

export const testFlag = (): string =>
  env.environment === ENVIRONMENTS.STAGING ||
  env.environment === ENVIRONMENTS.DEV
    ? "[TEST] "
    : "";
