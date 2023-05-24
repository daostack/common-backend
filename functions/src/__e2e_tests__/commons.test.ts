import { it, expect, describe, afterAll, assert } from "vitest";
import { signInUser } from "./utils/firebase/auth";
import { ApiEndpoints, api } from "./api";
import { resetEnvironment } from "./utils/reset";
import { flushTriggers } from "./utils/firebase";
import {
  CreatedCommon,
  CreatedFirebaseUser,
  commonFactory,
  userFactory,
} from "./fixtures";
import { getCommon, getCommonFeedItem, getDiscussion } from "./database";
import { DISCUSSION_PREDEFINED_TYPES } from "../shared/enums";

describe("/commons/create endpoint", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(ApiEndpoints.CreateCommon, payload);

    expect(res.status).toBe(401);
  });

  describe("Should create common successfully", () => {
    let cachedTestData:
      | { common: CreatedCommon; owner: CreatedFirebaseUser }
      | undefined = undefined;

    async function getOrCreateTestData() {
      if (cachedTestData) {
        return cachedTestData;
      }
      const owner = await userFactory.create();
      const common = await commonFactory.create({}, { transient: { owner } });
      cachedTestData = {
        common,
        owner,
      };
      return cachedTestData;
    }

    it("Can create common", async () => {
      const user = await userFactory.create();
      const auth = await signInUser(user.email, user.password);
      const testStartTime = Date.now();
      const payload = commonFactory.build();
      const res = await api.post(ApiEndpoints.CreateCommon, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      cachedTestData = {
        common: {
          ...payload,
          id: res.data.id,
        },
        owner: user,
      };
      await flushTriggers();
      const commonInDb = await getCommon(res.data.id);

      assert(commonInDb);
      expect(res.status).toBe(200);
      expect(commonInDb.name).toBe(payload.name);
      expect(
        commonInDb.memberCount,
        "Members count must include the owner"
      ).toBe(1);
      expect(
        commonInDb.founderId,
        "Founder must be the user who created the common"
      ).toBe(user.uid);
      expect(commonInDb.createdAt.toMillis()).toBeGreaterThan(testStartTime);
    });

    it("General discussion is created and pinned", async () => {
      const { common } = await getOrCreateTestData();
      const commonInDb = await getCommon(common.id);
      const pinnedGeneralFeedItem = commonInDb.pinnedFeedItems?.[0];

      assert(commonInDb);
      assert(pinnedGeneralFeedItem);

      const generalFeedItem = await getCommonFeedItem(
        common.id,
        pinnedGeneralFeedItem?.feedObjectId
      );

      assert(generalFeedItem);

      const generalDiscussion = await getDiscussion(generalFeedItem.data.id);

      assert(generalDiscussion);
      expect(generalDiscussion.predefinedType).toBe(
        DISCUSSION_PREDEFINED_TYPES.GENERAL
      );
      expect(generalDiscussion.title).toBe("General");
    });
  });

  describe("Should fail to create common", () => {
    it("Commons without default template are not supported", async () => {
      const user = await userFactory.create();
      const auth = await signInUser(user.email, user.password);

      const payload = commonFactory.build({ useTemplate: false });
      const res = await api.post(ApiEndpoints.CreateCommon, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(400);
      expect(res.data.error).to.include("unsupported");
    });
  });
});
