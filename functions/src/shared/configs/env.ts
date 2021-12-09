import merge from 'deepmerge';

import envConfig from './env/env_config.json';
import envSecrets from './env/env_secrets.json';
import { IEnv } from '../interfaces/IEnv';

export const env = merge(envConfig, envSecrets) as unknown as IEnv;
