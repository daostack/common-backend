import { it, expect, describe, afterAll, beforeEach, afterEach, assert } from "vitest";
import { resetEnvironment } from "./utils/reset";
import { CreatedCommon, CreatedFirebaseUser, commonFactory, discussionMessageFactory, userFactory } from "./fixtures";
import { getCommonFeedItemForObjectId, getCommonMemberByUser } from "./database";
import { CreatedCommonMember, commonMemberFactory } from "./fixtures/commonMember";
import { isDefined } from "../util";
import { flushTriggers, signInUser } from "./utils/firebase";
import { discussionFactory } from "./fixtures/discussion";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { ApiEndpoints, api } from "./api";
import { FeedObjectTypes, LastSeenEntity } from "../shared/interfaces";
import { discussionMessageCollection } from "../discussion/db/discussionMessage";
import { governanceDb } from "../governance/db";

type CommonTestData = { common: CreatedCommon; owner: CreatedFirebaseUser; members: CreatedCommonMember[] };

describe("Stream counts", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  describe.skip("First level counts", () => {
    let cachedTestData: CommonTestData | undefined = undefined;

    async function getOrCreateTestData() {
      if (cachedTestData) {
        const commonId = cachedTestData.common.id;
        return {
          ...cachedTestData,
          members: await Promise.all(
            cachedTestData.members.map(async (member) => {
              const memberInDb = await getCommonMemberByUser(commonId, member.userId);
              assert(memberInDb);
              return {
                ...memberInDb,
                user: member.user,
              };
            }),
          ),
        };
      }
      const owner = await userFactory.create();
      const common = await commonFactory.create({}, { transient: { owner } });
      const ownerMember = await getCommonMemberByUser(common.id, owner.uid);
      assert(ownerMember);

      const createdOwnerMember: CreatedCommonMember = {
        ...ownerMember,
        user: owner,
      };
      const member = await commonMemberFactory.create({}, { transient: { common, admin: owner } });
      cachedTestData = {
        common,
        owner,
        members: [createdOwnerMember, member],
      };
      return cachedTestData;
    }

    afterEach(async () => {
      const { members, common } = await getOrCreateTestData();
      await markCommonAsSeen({ members, common });
    });

    it.skip("Home discussion is unread by default", async () => {
      const { members } = await getOrCreateTestData();
      for (const member of members) {
        expect(member.streamsUnreadCount).toBe(1);
        expect(member.allStreamsUnreadCount).toBe(1);
        expect(member.streamsUnseenCount).toBe(0);
      }
    });

    it.skip("Streams unread is increased by new discussion", async () => {
      const shouldCreateSystemMessageInHome = true;
      const streamsToCreate = 1;
      const shouldCreateSystemMessageInNewDiscussion = true;
      let expectedStreamsUnreadCount = 0;
      if (shouldCreateSystemMessageInNewDiscussion) {
        expectedStreamsUnreadCount += streamsToCreate;
      }
      if (shouldCreateSystemMessageInHome) {
        expectedStreamsUnreadCount++;
      }

      let { common, members } = await getOrCreateTestData();
      assert(members[0]);
      const streamCreatorMember = members[0];
      const discussion = await discussionFactory.create(
        {},
        { transient: { memberUser: streamCreatorMember.user, common } },
      );
      const stream = await getCommonFeedItemForObjectId(common.id, discussion.id);
      assert(stream);

      ({ members } = await getOrCreateTestData());

      for (const member of members) {
        expect(member.streamsUnreadCount).toBe(expectedStreamsUnreadCount);
        expect(member.allStreamsUnreadCount).toBe(expectedStreamsUnreadCount);
        expect(member.streamsUnseenCount).toBe(0);
      }
    });
  });

  describe.only("Second level counts", () => {
    let cachedTestData: { commons: CommonTestData[] } | undefined = undefined;

    async function getOrCreateTestData() {
      if (cachedTestData) {
        return {
          commons: await Promise.all(
            cachedTestData.commons.map(async (common) => {
              const commonId = common.common.id;
              return {
                ...common,
                members: await Promise.all(
                  common.members.map(async (member) => {
                    const memberInDb = await getCommonMemberByUser(commonId, member.userId);
                    assert(memberInDb);
                    return {
                      ...memberInDb,
                      user: member.user,
                    };
                  }),
                ),
              };
            }),
          ),
        };
      }
      const commons: CommonTestData[] = [];
      let parentCommon: CreatedCommon | undefined = undefined;
      const levels = 2;
      const [owner, userToAdd] = await Promise.all([userFactory.create(), userFactory.create()]);
      for (let i = 0; i < levels; i++) {
        const common = await commonFactory.create(
          {},
          {
            transient: {
              owner,
              ...(parentCommon && {
                parent: { governance: await governanceDb.get({ commonId: parentCommon.id }, true) },
              }),
            },
          },
        );
        const ownerMember = await getCommonMemberByUser(common.id, owner.uid);
        assert(ownerMember);
        const createdOwnerMember: CreatedCommonMember = {
          ...ownerMember,
          user: owner,
        };
        const member = await commonMemberFactory.create({ user: userToAdd }, { transient: { common, admin: owner } });
        parentCommon = common;
        commons.unshift({
          common,
          owner,
          members: [createdOwnerMember, member],
        });
      }

      cachedTestData = { commons };
      return cachedTestData;
    }

    beforeEach(async () => {
      if (!cachedTestData) return;
      const { commons } = await getOrCreateTestData();
      for (const { members, common } of commons) {
        await markCommonAsSeen({ members, common });
      }
      await flushTriggers();
    });

    it.skip("Streams unread is increased by new discussion", async () => {
      const shouldCreateSystemMessageInHome = true;
      const streamsToCreate = 1;
      const shouldCreateSystemMessageInNewDiscussion = true;

      let { commons } = await getOrCreateTestData();
      let projectData = commons[0];
      let rootCommonData = commons[1];

      assert(projectData.members[0]);
      const streamCreatorMember = projectData.members[0];
      const discussion = await discussionFactory.create(
        {},
        { transient: { memberUser: streamCreatorMember.user, common: projectData.common } },
      );
      const stream = await getCommonFeedItemForObjectId(projectData.common.id, discussion.id);
      const projectStream = await getCommonFeedItemForObjectId(
        rootCommonData.common.id,
        projectData.common.id,
        FeedObjectTypes.Project,
      );
      assert(stream);
      assert(projectStream);

      ({ commons } = await getOrCreateTestData());
      projectData = commons[0];
      rootCommonData = commons[1];

      let expectedProjectStreamsUnreadCount = 0;
      if (shouldCreateSystemMessageInNewDiscussion) {
        expectedProjectStreamsUnreadCount += streamsToCreate;
      }
      if (shouldCreateSystemMessageInHome) {
        expectedProjectStreamsUnreadCount++;
      }
      for (const member of projectData.members) {
        expect(member.streamsUnreadCount).toBe(expectedProjectStreamsUnreadCount);
        expect(member.allStreamsUnreadCount).toBe(expectedProjectStreamsUnreadCount);
        expect(member.streamsUnseenCount).toBe(0);
      }

      let expectedStreamsUnreadCount = 0;
      if (shouldCreateSystemMessageInHome) {
        expectedStreamsUnreadCount += 1;
      }
      for (const member of rootCommonData.members) {
        expect(member.streamsUnreadCount).toBe(expectedStreamsUnreadCount);
        expect(member.allStreamsUnreadCount).toBe(expectedStreamsUnreadCount + expectedProjectStreamsUnreadCount);
        expect(member.streamsUnseenCount).toBe(0);
        expect(member.streamsUnreadCountByProjectStream).toHaveProperty(projectStream.id);
        expect(member.streamsUnreadCountByProjectStream[projectStream.id]).toBe(expectedProjectStreamsUnreadCount);
      }
    });

    it.only("Streams unread are increased by activity in linked stream", async () => {
      let { commons } = await getOrCreateTestData();
      const rootCommonData = commons[1];
      assert(rootCommonData);

      const sourceCommonData = commons[0];
      assert(sourceCommonData);

      const targetCommon = await commonFactory.create(
        {},
        {
          transient: {
            owner: rootCommonData.owner,
            parent: { governance: await governanceDb.get({ commonId: rootCommonData.common.id }, true) },
          },
        },
      );

      const ownerAuth = await signInUser(rootCommonData.owner.email, rootCommonData.owner.password);
      const discussion = await discussionFactory.create(
        {},
        { transient: { memberUser: rootCommonData.owner, common: sourceCommonData.common } },
      );
      const sourceLinkStream = await getCommonFeedItemForObjectId(sourceCommonData.common.id, discussion.id);
      assert(sourceLinkStream);

      await api.post(
        ApiEndpoints.LinkStream,
        {
          sourceCommonId: sourceCommonData.common.id,
          targetCommonId: targetCommon.id,
          userId: rootCommonData.owner.uid,
          feedObjectId: sourceLinkStream.id,
        },
        {
          headers: {
            Authorization: `${ownerAuth.idToken}`,
          },
        },
      );

      await flushTriggers();

      const targetLinkStream = await getCommonFeedItemForObjectId(targetCommon.id, discussion.id);
      assert(targetLinkStream);

      let targetCommonMembers = await Promise.all(
        rootCommonData.members.map(async (member) => {
          const memberInDb = await getCommonMemberByUser(targetCommon.id, member.userId);
          assert(memberInDb);
          return {
            ...memberInDb,
            user: member.user,
          };
        }),
      );

      await markCommonAsSeen({ members: targetCommonMembers, common: targetCommon });
      await markCommonAsSeen({ members: sourceCommonData.members, common: sourceCommonData.common });
      await markCommonAsSeen({ members: rootCommonData.members, common: rootCommonData.common });
      await flushTriggers();

      const messageCreator = targetCommonMembers[0];
      assert(messageCreator);

      await discussionMessageFactory.create(
        {},
        { transient: { discussion, common: targetCommon, member: messageCreator.user } },
      );

      targetCommonMembers = await Promise.all(
        targetCommonMembers.map(async (member) => {
          const memberInDb = await getCommonMemberByUser(targetCommon.id, member.userId);
          assert(memberInDb);
          return {
            ...memberInDb,
            user: member.user,
          };
        }),
      );

      let sourceCommonMembers = await Promise.all(
        sourceCommonData.members.map(async (member) => {
          const memberInDb = await getCommonMemberByUser(sourceCommonData.common.id, member.userId);
          assert(memberInDb);
          return {
            ...memberInDb,
            user: member.user,
          };
        }),
      );

      for (const member of [...targetCommonMembers, ...sourceCommonMembers]) {
        if (member.userId === messageCreator.userId) {
          expect(member.streamsUnreadCount).toBe(0);
          expect(member.allStreamsUnreadCount).toBe(0);
          expect(member.streamsUnseenCount).toBe(0);
        } else {
          expect(member.streamsUnreadCount).toBe(1);
          expect(member.allStreamsUnreadCount).toBe(1);
          expect(member.streamsUnseenCount).toBe(0);
        }
      }
    });
  });
});

async function markCommonAsSeen({ common, members }: Pick<CommonTestData, "common" | "members">) {
  const feedObjects = await CommonFeedSubcollection(common.id)
    .get()
    .then((snapshot) =>
      Promise.all(
        snapshot.docs.map(async (doc) => {
          const feedItem = doc.data();
          let discussionId: string;
          if (feedItem.data.type === FeedObjectTypes.Discussion) {
            discussionId = feedItem.data.id;
          } else if (feedItem.data.discussionId) {
            discussionId = feedItem.data.discussionId;
          } else {
            return;
          }
          const lastMessage = await discussionMessageCollection
            .where("discussionId", "==", discussionId)
            .orderBy("createdAt", "desc")
            .limit(1)
            .get()
            .then((snapshot) => snapshot.docs[0]);

          return {
            feedObjectId: feedItem.id,
            lastMessageId: lastMessage?.id,
          };
        }),
      ),
    )
    .then((feedObjects) => feedObjects.filter(isDefined));

  await Promise.all(
    members.map(async (member) => {
      await Promise.all(
        feedObjects.map(async ({ feedObjectId, lastMessageId }) => {
          const auth = await signInUser(member.user.email, member.user.password);
          await api.post(
            ApiEndpoints.MarkFeedObjectSeenForUser,
            {
              feedObjectId,
              commonId: common.id,
              lastSeenId: lastMessageId,
              type: LastSeenEntity.DiscussionMessage,
            },
            {
              headers: {
                Authorization: `${auth.idToken}`,
              },
            },
          );
        }),
      );
    }),
  );
}
