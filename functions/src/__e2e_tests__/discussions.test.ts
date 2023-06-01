import { it, expect, describe, afterAll, assert, beforeAll } from "vitest";
import { ApiEndpoints, api } from "./api";
import { resetEnvironment } from "./utils/reset";
import { flushTriggers, signInUser } from "./utils/firebase";
import {
  CreatedCommon,
  CreatedFirebaseUser,
  commonFactory,
  discussionMessageFactory,
  userFactory,
} from "./fixtures";
import { CreatedDiscussion, discussionFactory } from "./fixtures/discussion";
import { getDiscussion, getDiscussionMessage } from "./database";
import { faker } from "@faker-js/faker";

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

describe("/discussions/message endpoint", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload);

    expect(res.status).toBe(401);
  });

  describe("Should create message successfully", () => {
    let common: CreatedCommon;
    let owner: CreatedFirebaseUser;
    let discussion: CreatedDiscussion;
    beforeAll(async () => {
      owner = await userFactory.create();
      common = await commonFactory.create({}, { transient: { owner } });
      discussion = await discussionFactory.create(
        {},
        { transient: { member: owner, common } }
      );
    });

    it("Can create discussion message", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const payload = discussionMessageFactory.build(
        {},
        { transient: { discussion, common, member } }
      );
      const res = await api.post(
        ApiEndpoints.CreateDiscussionMessage,
        payload,
        {
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );
      await flushTriggers();

      expect(res.status).toBe(200);
      const messageInDb = await getDiscussionMessage(res.data.id);
      assert(messageInDb);
      expect(messageInDb.text).toBe(payload.text);
      assert(messageInDb.ownerType === "user");
      expect(messageInDb.ownerId).toBe(member.uid);
    });

    it("Can create discussion message with just an image", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const payload = discussionMessageFactory.build(
        {
          text: undefined,
          images: [{ title: faker.lorem.lines(1), value: faker.image.url() }],
        },
        { transient: { discussion, common, member } }
      );
      const res = await api.post(
        ApiEndpoints.CreateDiscussionMessage,
        payload,
        {
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );
      await flushTriggers();

      expect(res.status).toBe(200);
      const messageInDb = await getDiscussionMessage(res.data.id);
      assert(messageInDb);
    });

    it("Can create discussion message with just a file", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const payload = discussionMessageFactory.build(
        {
          text: undefined,
          files: [{ title: faker.lorem.lines(1), value: faker.image.url() }],
        },
        { transient: { discussion, common, member } }
      );
      const res = await api.post(
        ApiEndpoints.CreateDiscussionMessage,
        payload,
        {
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );
      await flushTriggers();

      expect(res.status).toBe(200);
      const messageInDb = await getDiscussionMessage(res.data.id);
      assert(messageInDb);
    });
  });

  describe("Should fail to create message", () => {
    let common: CreatedCommon;
    let owner: CreatedFirebaseUser;
    let discussion: CreatedDiscussion;
    beforeAll(async () => {
      owner = await userFactory.create();
      common = await commonFactory.create({}, { transient: { owner } });
      discussion = await discussionFactory.create(
        {},
        { transient: { member: owner, common } }
      );
    });

    it("Can't create message with no content", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const payload = discussionMessageFactory.build(
        {
          text: undefined,
          images: undefined,
          files: undefined,
        },
        { transient: { discussion, common, member } }
      );
      const res = await api.post(
        ApiEndpoints.CreateDiscussionMessage,
        payload,
        {
          headers: {
            Authorization: `${auth.idToken}`,
          },
        }
      );
      await flushTriggers();

      expect(res.status).toBe(400);
    });
  });
});
