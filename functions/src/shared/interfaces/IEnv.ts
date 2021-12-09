export interface IEnv {
    environment: 'staging' | 'production' | 'dev';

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
    };

    circlepay: {
      apiUrl: string;
      apiKey: string;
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
