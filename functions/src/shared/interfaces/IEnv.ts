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
      SENDGRID_API_KEY: string;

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

    durations: {
      funding: {
        countdownPeriod: number;
        quietEndingPeriod: number;
      };

      join: {
        countdownPeriod: number;
        quietEndingPeriod: number;
      };
    };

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

    slack: {
      errorWebhook: string;
    };
}
