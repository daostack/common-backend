/**
 * Do not remove! This file is here to allow running the whole report creation from a script.
 */

import admin from 'firebase-admin';
export type ServiceAccount = admin.ServiceAccount;
export const initializeApp = (serviceAccount: ServiceAccount) => {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: `https://${serviceAccount.projectId}.firebaseio.com`
  });
};
