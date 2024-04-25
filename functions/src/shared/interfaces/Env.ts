import { MemoryOption } from "firebase-functions/v2/options";
import { ENVIRONMENTS } from "../enums";

export interface Env {
  environment: ENVIRONMENTS;

  openAi: {
    apiKey: string;
  };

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

  endpoints: {
    base: string;
    notifications: string;
    appDomain: string;
  };

  bullmq: {
    connection: {
      host: string;
      port: number;
      username: string;
      db: number;
      password: string;
    };
  };

  functions: {
    defaultRegion: string[];
    api?: {
      memory?: MemoryOption;
    };
  };

  secretManagerProject: string;
}
