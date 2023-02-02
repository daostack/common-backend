import { Context } from "mocha";

import { http } from "./http.connector";
import { resetDB } from "./utils/db";
import { createUser } from "./utils/user";

import { test } from "./index.test";

export type InjectableContext = Readonly<{
  // properties injected using the Root Mocha Hooks
}>;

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
