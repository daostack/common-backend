import "../util/logger";

import { createCommon } from "./utils/common";
import { http } from "./http.connector";

jest.setTimeout(60 * 60 * 24 * 1000);
jest.mock("../settings");

describe("common", () => {
  test("create", async () => {
    const res = await createCommon(http);
    console.log({ res });
  });
});
