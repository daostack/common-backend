import {commonsBalance} from './commons-balance';
import {ReportName, ReportCreator} from './types';
import {payInsCommon} from './pay-ins-common';
import {payInsPerUser} from './pay-ins-per-user';
import {userPayInsPerCommon} from './user-pay-ins-per-common';

export const reportCreators: {
  -readonly [T in ReportName]: ReportCreator<T>;
} = {
  'commons-balance': commonsBalance,
  'pay-ins-common': payInsCommon,
  'pay-ins-per-user': payInsPerUser,
  'user-pay-ins-per-common': userPayInsPerCommon
};
