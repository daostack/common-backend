import "../util/logger";

import { createCommon } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { http } from "./http.connector";

describe("common", () => {
  it("create", async () => {
    const res = await createCommon(http);
    console.log({ res });
  });
});
