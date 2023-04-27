import { Context } from "mocha";

import { HttpConnector } from "./http.connector";
import { resetDB } from "./utils/db";
import { createUser } from "./utils/user";

import { test } from "./index.test";
import { LocalLogger, LogLevel } from "./test.logger";
import { alice, bob, charlie, dan } from "./utils/mocked.users";

export const httpAlice = new HttpConnector(alice);
export const httpBob = new HttpConnector(bob);
export const httpCharlie = new HttpConnector(charlie);
export const httpDan = new HttpConnector(dan);

export type InjectableContext = Readonly<{
  // properties injected using the Root Mocha Hooks
}>;

(global as any).logger = new LocalLogger(LogLevel.warn, LogLevel.warn, [
  "Testing authorization",
]);

// TestContext will be used by all the test
export type TestContext = Mocha.Context & Context;

export const mochaHooks = (): Mocha.RootHookObject => {
  return {
    async beforeAll(this: Mocha.Context) {
      const context: InjectableContext = {};

      await resetDB();
      await createUser(
        {
          firstName: "Alice",
          lastName: "Test",
          photoURL:
            "https://static.wikia.nocookie.net/aliceinwonderland/images/1/15/Alice_%28Disney%29.jpg/revision/latest/scale-to-width-down/250?cb=20210904220108",
          country: "",
          intro: "",
        },
        httpAlice
      );
      await createUser(
        {
          photoURL: "https://www.google.com",
          firstName: "Bob",
          lastName: "Test",
          country: "",
          intro: "",
        },
        httpBob
      );
      await createUser(
        {
          photoURL: "https://www.google.com",
          firstName: "Charlie",
          lastName: "Test",
          country: "",
          intro: "",
        },
        httpCharlie
      );

      await createUser(
        {
          firstName: "Dan",
          lastName: "Test",
          photoURL: "https://www.name-doctor.com/nomi.png/47080.png",
          country: "",
          intro: "",
        },
        httpDan
      );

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
