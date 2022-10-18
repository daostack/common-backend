import { ENVIRONMENTS } from '../enums/ENVIRONMENTS';

export interface Env {
  environment: ENVIRONMENTS;

  firebase: {
    databaseURL: string;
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

  vpcConnector: string

  endpoints: {
    base: string;
    notifications: string;
    appDomain: string;
  };

  secretManagerProject: string;
}
