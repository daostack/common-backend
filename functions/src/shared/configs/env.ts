import { merge } from "lodash";

import envConfig from "./env/env_config.json";
import envSecrets from "./env/env_secrets.json";
import { Env } from "../interfaces";

export const env = merge(envConfig, envSecrets) as unknown as Env;
