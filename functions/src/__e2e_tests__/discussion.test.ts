import "../util/logger";

import { alice } from "./utils/mocked.users";
import { initCommon } from "./utils/init";

describe("discussions", () => {
  beforeAll(async () => {
    const res = await initCommon(alice);
    console.log({ res });
  });

  test("create", async () => {
    console.log("hi");
  });
});
