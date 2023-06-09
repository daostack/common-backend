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
import { discussionFactory } from "./fixtures/discussion";
import { Timestamp } from "firebase-admin/firestore";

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
      assert(commonInDb);

      const pinnedGeneralFeedItem = commonInDb.pinnedFeedItems?.[0];
      assert(pinnedGeneralFeedItem);

      const generalFeedItem = await getCommonFeedItem(
        common.id,
        pinnedGeneralFeedItem.feedObjectId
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

describe("/commons/:commonId/feed-items", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(
      ApiEndpoints.GetCommonFeedItems("test"),
      payload
    );

    expect(res.status).toBe(401);
  });

  describe("Should get feed items", () => {
    let cachedTestData:
      | { common: CreatedCommon; owner: CreatedFirebaseUser }
      | undefined = undefined;

    async function getOrCreateTestData(forceRefresh = false) {
      if (cachedTestData && !forceRefresh) {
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

    it("Pinned feed items are ignored", async () => {
      const { common, owner } = await getOrCreateTestData(true);
      const auth = await signInUser(owner.email, owner.password);
      /**
       * Ensure that there is a pinned feed item.
       * By default, the general discussion is pinned.
       */
      const commonInDb = await getCommon(common.id);
      const pinnedGeneralFeedItem = commonInDb?.pinnedFeedItems?.[0];
      assert(pinnedGeneralFeedItem);
      // Create a new feed item
      const discussion = await discussionFactory.create(undefined, {
        transient: { common, member: owner },
      });

      const res = await api.get(ApiEndpoints.GetCommonFeedItems(common.id), {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });

      expect(res.status).toBe(200);
      expect(res.data.data.feedItems).toHaveLength(1);
      const feedItem = res.data.data.feedItems[0];
      expect(feedItem.data.id).toBe(discussion.id);
    });

    it("Can get paginated feed items", async () => {
      const { common, owner } = await getOrCreateTestData(true);
      const auth = await signInUser(owner.email, owner.password);

      // Create 20 discussions
      await Promise.all(
        Array.from({ length: 15 }).map(() =>
          discussionFactory.create(
            {},
            {
              transient: { common, member: owner },
            }
          )
        )
      );

      const firstPageRes = await api.get(
        ApiEndpoints.GetCommonFeedItems(common.id),
        {
          params: {
            limit: 10,
          },
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );
      expect(firstPageRes.status).toBe(200);
      expect(firstPageRes.data.data.feedItems).toHaveLength(10);
      expect(firstPageRes.data.hasMore).toBe(true);

      const lastDocTimestamp = new Timestamp(
        firstPageRes.data.lastDocTimestamp._seconds,
        firstPageRes.data.lastDocTimestamp._nanoseconds
      );
      const secondPageRes = await api.get(
        ApiEndpoints.GetCommonFeedItems(common.id),
        {
          params: {
            limit: 10,
            startAfter: lastDocTimestamp.toDate(),
          },
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );

      expect(secondPageRes.status).toBe(200);
      expect(secondPageRes.data.data.feedItems).toHaveLength(5);
    });
  });
});
