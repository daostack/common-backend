import { expect } from "chai";

import { DEFAULT_COMMON } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { commonsServices } from "../commons/services";
import { CreateCommonPayload } from "../shared";
import { TransactionManager } from "../util/dbutils/TransactionManager";
import { httpAlice } from "./setup";
import { db } from "../settings";

/** test the TransactionManager */
describe("projects", () => {
  let res: any;

  before(async () => {
    const payload: CreateCommonPayload = DEFAULT_COMMON;

    DEFAULT_COMMON.userId = httpAlice.logged.uid;

    res = await db.runTransaction(async (transaction) => {
      const manager = new TransactionManager(transaction);

      const result = await commonsServices.create(payload, manager);

      try {
        manager.applyWrites();
      } catch (e) {
        logger.error(e as any);
      }

      return result;
    });
  });

  it("run correctly", async () => {
    expect(res).to.not.be.undefined;
  });
});
