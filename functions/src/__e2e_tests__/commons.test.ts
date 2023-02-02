import "../util/logger";

import { createCommon } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";

describe("common", () => {
  it("create", async () => {
    const res = await createCommon();
    console.log({ res });
  });
});
