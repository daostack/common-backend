import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { SecretManagerServiceClient } from "@google-cloud/secret-manager";

import { env } from "../shared/configs/env";
import { ADMIN_KEYS } from "../shared/configs/ADMIN_KEYS";

import { CommonError } from "../util/errors";

export const databaseURL = `http://${process.env.FIRESTORE_EMULATOR_HOST}`;
export const paymeApi = "";
export const baseUrl = "https//localhost";

export const REDISHOST = "https//localhost";
export const REDISPORT = 6379;

// process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080'

initializeApp({
  credential: cert(ADMIN_KEYS as unknown as string),
  databaseURL,
});

const secretClient = new SecretManagerServiceClient();

const getSecretFn = async (secretName: string) => {
  const secret = `projects/${env.secretManagerProject}/secrets/${secretName}/versions/latest`;
  const [secretResult] = await secretClient.accessSecretVersion({
    name: secret,
  });
  if (!secretResult || !secretResult?.payload || !secretResult?.payload?.data)
    throw new CommonError("Secret not found", { secretName });
  return secretResult.payload.data.toString();
};

export const db = getFirestore();
export const getSecret = getSecretFn;

db.settings({
  ignoreUndefinedProperties: true,
  ...(process.env.FIRESTORE_EMULATOR_HOST === "localhost:8080" && {
    host: "localhost",
    port: 8080,
  }),
});
