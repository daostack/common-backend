import { Context } from "mocha";

import { http } from "./http.connector";
import { resetDB } from "./utils/db";
import { createUser } from "./utils/user";

/** setup firebase */
import "../settings";

export type InjectableContext = Readonly<{
  // properties injected using the Root Mocha Hooks
}>;

// TestContext will be used by all the test
export type TestContext = Mocha.Context & Context;

export const mochaHooks = (): Mocha.RootHookObject => {
  return {
    async beforeAll(this: Mocha.Context) {
      // asynchronously initialize (testable) system components

      console.log("here");

      const context: InjectableContext = {
        // pass the system components here
      };

      await resetDB();
      await createUser(http);

      Object.assign(this, context);
    },

    beforeEach(this: TestContext) {
      // the contents of the Before Each hook
    },

    afterAll(this: TestContext) {
      // the contents of the After All hook
    },

    afterEach(this: TestContext) {
      // the contents of the After Each hook
    },
  };
};
