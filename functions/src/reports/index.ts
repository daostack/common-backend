import functions from 'firebase-functions';
import {commonDb} from '../common/database';
import {PERMISSION} from '../permissions/constants';
import {db} from '../settings';
import {createReport} from './create-common-report';
import { validateUserPermission } from './validate-permissions';

export const createCommonReport = functions.https.onCall(
  async (data, context) => {
    if (
      context.auth &&
      'commonId' in data &&
      typeof data.commonId === 'string'
    ) {
      const common = await commonDb.get(data.commonId);
      validateUserPermission(common, context.auth, PERMISSION.founder);
      const report = await createReport(common);
      await db.doc(`daos/${common.id}/reports`).set(report);
    }
  }
);