import { it, expect, describe, afterAll, assert } from "vitest";
import { ApiEndpoints, api } from "./api";
import { resetEnvironment } from "./utils/reset";
import { commonFactory, userFactory } from "./fixtures";
import { governanceDb } from "../governance/db";
import { discussionFactory } from "./fixtures/discussion";
import { getCommonFeedItemForObjectId } from "./database";
import { flushTriggers, signInUser } from "./utils/firebase";

describe("/commons/move-stream endpoint", () => {
  afterAll(async () => {
    await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(ApiEndpoints.MoveStream, payload);
    expect(res.status).toBe(401);
  });

  it("Moves a stream", async () => {
    const owner = await userFactory.create();
    const rootCommon = await commonFactory.create(
      {},
      {
        transient: {
          owner,
        },
      },
    );

    const [childCommon1, childCommon2] = await Promise.all([
      commonFactory.create(
        {},
        {
          transient: {
            owner,
            parent: { governance: await governanceDb.get({ commonId: rootCommon.id }, true) },
          },
        },
      ),
      commonFactory.create(
        {},
        {
          transient: {
            owner,
            parent: { governance: await governanceDb.get({ commonId: rootCommon.id }, true) },
          },
        },
      ),
    ]);

    const discussion = await discussionFactory.create({}, { transient: { memberUser: owner, common: childCommon1 } });
    let childCommon1Stream = await getCommonFeedItemForObjectId(childCommon1.id, discussion.id);
    assert(childCommon1Stream);
    const ownerAuth = await signInUser(owner.email, owner.password);
    await api.post(
      ApiEndpoints.MoveStream,
      {
        feedObjectId: childCommon1Stream.id,
        sourceCommonId: childCommon1.id,
        targetCommonId: childCommon2.id,
      },
      {
        headers: {
          Authorization: ownerAuth.idToken,
        },
      },
    );
    await flushTriggers();
    childCommon1Stream = await getCommonFeedItemForObjectId(childCommon1.id, discussion.id);
    assert(childCommon1Stream);
    expect(childCommon1Stream.isDeleted).toBe(true);

    const childCommon2Stream = await getCommonFeedItemForObjectId(childCommon2.id, discussion.id);
    assert(childCommon2Stream);
    expect(childCommon2Stream.isDeleted).toBe(false);
  });
});
