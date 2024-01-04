import { merge } from "lodash";

import envConfig from "./env/env_config.json";
import envSecrets from "./env/env_secrets.json";
import { Env } from "../interfaces";
import { ENVIRONMENTS } from "../enums";

const env = merge(envConfig, envSecrets) as unknown as Env;
if (process.env.NODE_ENV === ENVIRONMENTS.LOCAL) {
  env.environment = ENVIRONMENTS.LOCAL;
}

export { env };
