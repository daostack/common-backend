import { ENVIRONMENTS } from '../enums/ENVIRONMENTS';

export interface IEnv {
  environment: ENVIRONMENTS;

  firebase: {
    databaseURL: string;
    logsUrl: string;
  };

  metadata: {
    app: {
      currentVersion: string;
      oldestSupportedVersion: string;
    };
  };

  mail: {
    sender: string;
    payoutEmail: string;
    adminMail: string;
    office: string;
  };

  payme: {
    apiUrl: string;
  };

  redis: {
    REDISHOST: string,
    REDISPORT: number
  }

  endpoints: {
    base: string;
    notifications: string;
    appDomain: string;
  };

  secretManagerProject: string;
  local: string;

  admin: {
    local: string;
    url: string;
  };

  payouts: {
    approvers: string[];
    neededApprovals: number;
  };

  backoffice: {
    sheetUrl: string;
  };
}
