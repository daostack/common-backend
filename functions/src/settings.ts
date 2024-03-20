import { cert, initializeApp } from "firebase-admin/app";
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

import { env, ADMIN_KEYS } from "./shared/configs";

import { SecretManagerServiceClient } from "@google-cloud/secret-manager";
import { CommonError } from "./util/errors";

export const databaseURL = env.firebase.databaseURL;
export const paymeApi = env.payme.apiUrl;
export const baseUrl = env.endpoints.base;

// process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080'

let _db: ReturnType<typeof getFirestore> = undefined as unknown as ReturnType<
  typeof getFirestore
>;
if (admin.apps.length === 0) {
  initializeApp({
    credential: cert(ADMIN_KEYS as unknown as string),
    databaseURL,
  });
  _db = getFirestore();
  _db.settings({
    // preferRest: true,
    ignoreUndefinedProperties: true,
    ...(process.env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8080" && {
      host: "127.0.0.1",
      port: 8080,
    }),
  });
} else {
  _db = getFirestore();
}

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

export const db = _db;
export const getSecret = getSecretFn;
export const messaging = admin.messaging();
