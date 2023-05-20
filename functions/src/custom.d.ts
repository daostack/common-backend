import { Logger, LogFn } from 'pino'
import { ENVIRONMENTS } from './shared/enums/ENVIRONMENTS';
import { User } from './shared/interfaces';

declare global {
  declare namespace Express {
    export interface Request {
      user: User

      /**
       * Unique ID for each request made
       */
      requestId: string;

      /**
       * The IP address, parsed from the AppEngine headers or
       * 127.0.0.1 if unable to do so
       */
      ipAddress: string;
    }
  }


  declare namespace NodeJS {
    export interface ProcessEnv {
      NODE_ENV: ENVIRONMENTS;
    }
  }

  declare const logger: Logger & {
    notice: LogFn
  };
}