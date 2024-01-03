import { it, expect, describe, afterAll, assert, beforeAll } from "vitest";
import { ApiEndpoints, api } from "./api";
import { resetEnvironment } from "./utils/reset";
import { flushTriggers, signInUser } from "./utils/firebase";
import { CreatedCommon, CreatedFirebaseUser, commonFactory, discussionMessageFactory, userFactory } from "./fixtures";
import { CreatedDiscussion, discussionFactory } from "./fixtures/discussion";
import {
  getCommonFeedItemForObjectId,
  getCommonFeedObjectUserUnique,
  getDiscussion,
  getDiscussionMessage,
} from "./database";
import { faker } from "@faker-js/faker";
import { PROPOSALS } from "../shared/enums";
import { proposalFactory } from "./fixtures/proposal";
import { DiscussionMessageOwnerType, LastSeenEntity } from "../shared/interfaces";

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
      expect(discussionInDb.ownerId, "Owner must be the user who created the discussion").toBe(owner.uid);
      expect(discussionInDb.commonId).toBe(common.id);
    });
  });
});

describe("POST /discussions/message endpoint", () => {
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
      discussion = await discussionFactory.create({}, { transient: { memberUser: owner, common } });
    });

    it("Can create discussion message", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const payload = discussionMessageFactory.build({}, { transient: { discussion, common, member } });
      const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(200);
      const messageInDb = await getDiscussionMessage(res.data.id);
      assert(messageInDb);
      expect(messageInDb.text).toBe(payload.text);
      assert(messageInDb.ownerType === DiscussionMessageOwnerType.User);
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
        { transient: { discussion, common, member } },
      );
      const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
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
          files: [
            { title: faker.lorem.lines(1), value: faker.image.url(), size: faker.number.int(1000000), name: "test" },
          ],
        },
        { transient: { discussion, common, member } },
      );
      const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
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
      discussion = await discussionFactory.create({}, { transient: { memberUser: owner, common } });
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
        { transient: { discussion, common, member } },
      );
      const res = await api.post(ApiEndpoints.CreateDiscussionMessage, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(400);
    });
  });
});

describe.only("DELETE /discussions/message endpoint", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.delete(ApiEndpoints.DeleteDiscussionMessage, payload);

    expect(res.status).toBe(401);
  });

  describe("Should delete message successfully", () => {
    let _testDataCache: {
      common: CreatedCommon;
      owner: CreatedFirebaseUser;
      discussion: CreatedDiscussion;
    };

    async function getOrCreateTestData(forceRefresh = false) {
      if (!_testDataCache || forceRefresh) {
        const owner = await userFactory.create();
        const common = await commonFactory.create({}, { transient: { owner } });
        const discussion = await discussionFactory.create({}, { transient: { memberUser: owner, common } });
        _testDataCache = { common, owner, discussion };
      }
      return _testDataCache;
    }

    async function getOrCreateTestDiscussion(forceRefresh: boolean) {
      const testDataCache = await getOrCreateTestData();
      if (!forceRefresh) return testDataCache.discussion;
      const discussion = await discussionFactory.create(
        {},
        {
          transient: {
            memberUser: testDataCache.owner,
            common: testDataCache.common,
          },
        },
      );
      testDataCache.discussion = discussion;
      return discussion;
    }

    it("Can delete discussion message", async () => {
      const { common, owner, discussion } = await getOrCreateTestData();
      const auth = await signInUser(owner.email, owner.password);
      const member = owner;
      const message = await discussionMessageFactory.create({}, { transient: { discussion, common, member } });

      // Make sure message exists
      expect(await getDiscussionMessage(message.id)).toBeDefined();

      const res = await api.delete(ApiEndpoints.DeleteDiscussionMessage, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
        data: { id: message.id },
      });
      await flushTriggers();

      // Make sure message is deleted
      expect(res.status).toBe(200);
      expect(await getDiscussionMessage(message.id)).toBeUndefined();
    });

    it("Users unread message count should decrement if they have not seen the message deleted", async () => {
      /**
       * In this test we will create a discussion and add two additional
       * members to it. Then we will create two messages and make sure
       * the unread count is updated for both members. Then we will delete one
       * message and make sure the unread count is updated for both members.
       */
      const { common, owner } = await getOrCreateTestData();
      const discussion = await getOrCreateTestDiscussion(true);
      const feedItem = await getCommonFeedItemForObjectId(common.id, discussion.id);
      assert(feedItem, "Feed item must exist");
      /**
       * Create 2 members and have them as members of the common
       */
      const [member1, member2] = await Promise.all([userFactory.create(), userFactory.create()]);
      const [member1Auth, member2Auth] = await Promise.all([
        signInUser(member1.email, member1.password),
        signInUser(member2.email, member2.password),
      ]);
      const memberAdmittanceResponses = await Promise.all(
        [member1Auth, member2Auth].map((auth) =>
          api.post(
            ApiEndpoints.CreateProposal,
            proposalFactory.build(
              {
                type: PROPOSALS.MEMBER_ADMITTANCE,
              },
              { transient: { common } },
            ),
            {
              headers: {
                Authorization: `${auth.idToken}`,
              },
            },
          ),
        ),
      );
      await flushTriggers();
      for (const res of memberAdmittanceResponses) {
        expect(res.status).toBe(200);
      }

      /**
       * Create a message and mark them as seen for both members
       * so that the unread count starts being tracked
       */
      await (async () => {
        const messageToSee = await discussionMessageFactory.create(
          {},
          { transient: { discussion, common, member: owner } },
        );
        await Promise.all(
          [member1Auth, member2Auth].map((auth) =>
            api.post(
              ApiEndpoints.MarkFeedObjectSeenForUser,
              {
                feedObjectId: feedItem.id,
                commonId: common.id,
                lastSeenId: messageToSee.id,
                type: LastSeenEntity.DiscussionMessage,
              },
              {
                headers: {
                  Authorization: `${auth.idToken}`,
                },
              },
            ),
          ),
        );
        await flushTriggers();
      })();

      /**
       * Create two messages and make sure they are counted for both members
       */
      const messageCreator = owner;
      const messageCreatorAuth = await signInUser(messageCreator.email, messageCreator.password);
      const messageToDelete = await discussionMessageFactory.create(
        {},
        { transient: { discussion, common, member: messageCreator } },
      );
      await discussionMessageFactory.create({}, { transient: { discussion, common, member: messageCreator } });

      await (async () => {
        const [member1FeedObjectUserUnique, member2FeedObjectUserUnique] = await Promise.all([
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member1.uid,
          }),
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member2.uid,
          }),
        ]);

        assert(member1FeedObjectUserUnique, "Member 1 must have feed object user object");
        assert(member2FeedObjectUserUnique, "Member 2 must have feed object user object");

        expect(member1FeedObjectUserUnique.count).toBe(2);
        expect(member2FeedObjectUserUnique.count).toBe(2);
      })();

      /**
       * Delete one message and make sure the count is updated
       * for both members
       */
      const res = await api.delete(ApiEndpoints.DeleteDiscussionMessage, {
        headers: {
          Authorization: `${messageCreatorAuth.idToken}`,
        },
        data: { id: messageToDelete.id },
      });
      await flushTriggers();

      expect(res.status).toBe(200);

      await (async () => {
        const [member1FeedObjectUserUnique, member2FeedObjectUserUnique] = await Promise.all([
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member1.uid,
          }),
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member2.uid,
          }),
        ]);

        assert(member1FeedObjectUserUnique, "Member 1 must have feed object user object");
        assert(member2FeedObjectUserUnique, "Member 2 must have feed object user object");

        expect(member1FeedObjectUserUnique.count).toBe(1);
        expect(member2FeedObjectUserUnique.count).toBe(1);
      })();
    });

    it("Users unread message count should not decrement if they have seen the message deleted", async () => {
      /**
       * In this test we will create a discussion and add two additional
       * members to it. A message will be created and both members will see it.
       * Then we will create two messages and one of the members will see it.
       * Then we will delete the message that the member has seen and make sure
       * the unread count is not updated for that member, but it is updated for
       * the other member.
       */
      const { common, owner } = await getOrCreateTestData();
      const discussion = await getOrCreateTestDiscussion(true);
      const feedItem = await getCommonFeedItemForObjectId(common.id, discussion.id);
      assert(feedItem, "Feed item must exist");
      /**
       * Create 2 members and have them as members of the common
       */
      const [member1, member2] = await Promise.all([userFactory.create(), userFactory.create()]);
      const [member1Auth, member2Auth] = await Promise.all([
        signInUser(member1.email, member1.password),
        signInUser(member2.email, member2.password),
      ]);
      const memberAdmittanceResponses = await Promise.all(
        [member1Auth, member2Auth].map((auth) =>
          api.post(
            ApiEndpoints.CreateProposal,
            proposalFactory.build(
              {
                type: PROPOSALS.MEMBER_ADMITTANCE,
              },
              { transient: { common } },
            ),
            {
              headers: {
                Authorization: `${auth.idToken}`,
              },
            },
          ),
        ),
      );
      await flushTriggers();
      for (const res of memberAdmittanceResponses) {
        expect(res.status).toBe(200);
      }

      /**
       * Create a message and make sure it is seen by both members
       */
      await (async () => {
        const messageToSee = await discussionMessageFactory.create(
          {},
          { transient: { discussion, common, member: owner } },
        );
        await Promise.all(
          [member1Auth, member2Auth].map((auth) =>
            api.post(
              ApiEndpoints.MarkFeedObjectSeenForUser,
              {
                feedObjectId: feedItem.id,
                commonId: common.id,
                lastSeenId: messageToSee.id,
                type: LastSeenEntity.DiscussionMessage,
              },
              {
                headers: {
                  Authorization: `${auth.idToken}`,
                },
              },
            ),
          ),
        );
        await flushTriggers();
      })();

      /**
       * Create two messages and Member 1 will see the message
       * to be deleted.
       */
      const messageCreator = owner;
      const messageCreatorAuth = await signInUser(messageCreator.email, messageCreator.password);
      const messageToDelete = await discussionMessageFactory.create(
        {},
        { transient: { discussion, common, member: messageCreator } },
      );

      await api.post(
        ApiEndpoints.MarkFeedObjectSeenForUser,
        {
          feedObjectId: feedItem.id,
          commonId: common.id,
          lastSeenId: messageToDelete.id,
          type: LastSeenEntity.DiscussionMessage,
        },
        {
          headers: {
            Authorization: `${member1Auth.idToken}`,
          },
        },
      );
      await flushTriggers();
      await discussionMessageFactory.create({}, { transient: { discussion, common, member: messageCreator } });

      /**
       * Delete one message and make sure the count is updated
       * for both members
       */
      const res = await api.delete(ApiEndpoints.DeleteDiscussionMessage, {
        headers: {
          Authorization: `${messageCreatorAuth.idToken}`,
        },
        data: { id: messageToDelete.id },
      });
      await flushTriggers();

      expect(res.status).toBe(200);

      await (async () => {
        const [member1FeedObjectUserUnique, member2FeedObjectUserUnique] = await Promise.all([
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member1.uid,
          }),
          getCommonFeedObjectUserUnique({
            commonId: common.id,
            feedItemId: feedItem.id,
            userId: member2.uid,
          }),
        ]);

        assert(member1FeedObjectUserUnique, "Member 1 must have feed object user object");
        assert(member2FeedObjectUserUnique, "Member 2 must have feed object user object");

        expect(member1FeedObjectUserUnique.count).toBe(1);
        expect(member2FeedObjectUserUnique.count).toBe(1);
      })();
    });
  });
});
