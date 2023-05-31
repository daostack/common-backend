import { it, expect, describe, afterAll, assert, beforeAll } from "vitest";
import { ApiEndpoints, api } from "./api";
import { resetEnvironment } from "./utils/reset";
import { flushTriggers, signInUser } from "./utils/firebase";
import {
  CreatedCommon,
  CreatedFirebaseUser,
  commonFactory,
  userFactory,
} from "./fixtures";
import { discussionFactory } from "./fixtures/discussion";
import { getDiscussion } from "./database";

describe("/discussions/create endpoint", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(ApiEndpoints.CreateDiscussion, payload);

    expect(res.status).toBe(401);
  });

  describe("Should create discussion successfully", () => {
    let common: CreatedCommon;
    let owner: CreatedFirebaseUser;
    beforeAll(async () => {
      owner = await userFactory.create();
      common = await commonFactory.create({}, { transient: { owner } });
    });

    it("Can create discussion", async () => {
      const auth = await signInUser(owner.email, owner.password);

      const payload = discussionFactory.build({}, { transient: { common } });
      const res = await api.post(ApiEndpoints.CreateDiscussion, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(200);

      const discussionInDb = await getDiscussion(res.data.id);
      assert(discussionInDb);
      expect(discussionInDb.title).toBe(payload.title);
      expect(
        discussionInDb.ownerId,
        "Owner must be the user who created the discussion"
      ).toBe(owner.uid);
      expect(discussionInDb.commonId).toBe(common.id);
    });
  });
});
