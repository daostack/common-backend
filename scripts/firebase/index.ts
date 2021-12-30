import admin from 'firebase-admin';
import serviceAccount from './ServiceAccount.json';

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  databaseURL: 'https://common-daostack.firebaseio.com'
});

export default admin;
export * from './batchProcess';
export * from './collections';
export * from './timestamp';
export * from './utils';