import { ENVIRONMENTS } from "../enums";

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

  endpoints: {
    base: string;
    notifications: string;
    appDomain: string;
  };

  functions: {
    defaultRegion: string[];
  };

  secretManagerProject: string;
}
