import "../util/logger";

import { createCommon } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { http } from "./http.connector";
import { expect } from "chai";

describe("common", () => {
  const NAME = "My Common";

  it("create", async () => {
    const common = await createCommon(http, { name: NAME });
    expect(common.name).to.be.eq(NAME);
  });
});
