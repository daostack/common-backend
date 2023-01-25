import { create } from "../commons/controllers";

describe("create common", () => {
  const req = {};

  /* eslint-disable */
  create(req as any, {} as any, () => {});
  /* eslint-enable */
});
