import admin from 'firebase-admin';

import { env } from './shared/configs/env';
import { ADMIN_KEYS } from './shared/configs/ADMIN_KEYS';

// @todo Refactor for TypeScript
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import { CommonError } from './util/errors';

export const databaseURL = env.firebase.databaseURL;
export const paymeApi = env.payme.apiUrl;
export const baseUrl = env.endpoints.base;

export const REDISHOST = env.redis.REDISHOST;
export const REDISPORT = env.redis.REDISPORT;

// let dbFn: any
let getSecretFn: (secretName: string) => Promise<string>;

if (process.env.NODE_ENV === 'test') {
  process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';

  getSecretFn = (secretName: string): Promise<string> => Promise.resolve(secretName);

  admin.initializeApp({
    projectId: 'test',
    credential: admin.credential?.applicationDefault()
  });
} else {
  admin.initializeApp({
    credential: admin.credential.cert(ADMIN_KEYS as unknown as string),
    databaseURL
  });

  const secretClient = new SecretManagerServiceClient();

  getSecretFn = async (secretName: string) => {
    const secret = `projects/${env.secretManagerProject}/secrets/${secretName}/versions/latest`;
    const [secretResult] = await secretClient.accessSecretVersion({ name: secret });
    if (!secretResult || !secretResult?.payload || !secretResult?.payload?.data) throw new CommonError('Secret not found', { secretName })
    return secretResult.payload.data.toString();
  };
}

export const db = admin.firestore();
export const getSecret = getSecretFn;

db.settings({
  ignoreUndefinedProperties: true
});