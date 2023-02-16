import { expect } from "chai";

import { Common } from "../shared/interfaces/commons/Common";

import { createCommon } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice } from "./utils/mocked.users";

describe("common", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let common: Common;

  before(async () => {
    common = await createCommon({ name: COMMON_NAME }, httpAlice);
  });

  it("create", async () => {
    expect(common.name).to.be.eq(COMMON_NAME);
  });
});
