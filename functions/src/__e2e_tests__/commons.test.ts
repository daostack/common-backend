import "../util/logger";

import { HttpConnector } from "./http.connector";
import "../settings";
import { createCommon } from "./utils/common";
import { alice } from "./utils/mocked.users";

jest.setTimeout(60 * 60 * 24 * 1000);
jest.mock("../settings");

describe("common", () => {
  const http = new HttpConnector(alice);

  test("create", async () => {
    const res = await createCommon(http);
    console.log({ res });
  });
});
