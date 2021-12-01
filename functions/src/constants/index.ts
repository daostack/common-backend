import merge from 'deepmerge';

import adminKeys from './env/adminsdk-keys.json';
import envConfig from './env/env_config.json';
import envSecrets from './env/env_secrets.json';
import { IEnv } from '../shared/interfaces/IEnv';

export const env = merge(envConfig, envSecrets) as unknown as IEnv;

export { adminKeys };
