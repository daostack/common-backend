import { Context } from "mocha";

import { http } from "./http.connector";
import { resetDB } from "./utils/db";
import { createUser } from "./utils/user";

import { test } from "./index.test";

export type InjectableContext = Readonly<{
  // properties injected using the Root Mocha Hooks
}>;

/* eslint-disable */
const localLogger = {
  debug: (...args: any) => {
    console.log('[NOTICE] '+args[0]);
  },

  info: (...args: any) => {
    console.log('[INFO]   '+args[0]);
  },

  notice:  (...args: any) => {
    console.log('[NOTICE] '+args[0]);
  },

  warn: (...args: any) => {
    console.warn('[WARN]   '+args[0], args[1]);
  },

  error: (...args: any) => {
    console.error('[ERROR]  '+args[0], args[1]);
  },

  critical: (...args: any) => {
    console.error('[CRITICAL]'+args[0], args[1]);
  },
};

(global as any).logger = localLogger;
/* eslint-enable */

// TestContext will be used by all the test
export type TestContext = Mocha.Context & Context;

export const mochaHooks = (): Mocha.RootHookObject => {
  return {
    async beforeAll(this: Mocha.Context) {
      const context: InjectableContext = {};

      await resetDB();
      await createUser(http);

      Object.assign(this, context);
    },

    beforeEach(this: TestContext) {
      // the contents of the Before Each hook
    },

    async afterAll(this: TestContext) {
      await test.cleanup();
    },

    afterEach(this: TestContext) {
      // the contents of the After Each hook
    },
  };
};
