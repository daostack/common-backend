import { it, expect, describe, afterAll, beforeAll, beforeEach, assert } from "vitest";
import { ApiEndpoints, api } from "./api";
// import { resetEnvironment } from "./utils/reset";
import { flushTriggers, signInUser } from "./utils/firebase";
import { CreatedCommon, CreatedFirebaseUser, commonFactory, userFactory } from "./fixtures";
import { proposalFactory } from "./fixtures/proposal";
import { PROPOSALS } from "../shared/enums";
import { getCommonGovernance } from "./database";

describe("/proposals/create endpoint", () => {
  afterAll(async () => {
    // await resetEnvironment();
  });

  it("Requires authentication", async () => {
    const payload = {};
    const res = await api.post(ApiEndpoints.CreateProposal, payload);

    expect(res.status).toBe(401);
  });

  describe("Should create proposal successfully", () => {
    let common: CreatedCommon;
    let owner: CreatedFirebaseUser;
    beforeAll(async () => {
      owner = await userFactory.create();
    });

    beforeEach(async () => {
      common = await commonFactory.create({}, { transient: { owner } });
    });

    it("Can create proposal of type SURVEY", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.SURVEY,
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(200);
    });

    it("Can create proposal of type FUNDS_ALLOCATION", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.FUNDS_ALLOCATION,
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(200);
    });

    it("Can create proposal of type DELETE_COMMON", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.DELETE_COMMON,
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();
      expect(res.status).toBe(200);
    });

    it("Can create proposal of type MEMBER_ADMITTANCE", async () => {
      const newMember = await userFactory.create();
      const auth = await signInUser(newMember.email, newMember.password);
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.MEMBER_ADMITTANCE,
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      expect(res.status).toBe(200);
    });

    it("Can create proposal of type ASSIGN_CIRCLE", async () => {
      /**
       * Setup: create a new member and add them to the common.
       */
      const auth = await signInUser(owner.email, owner.password);
      const newMember = await userFactory.create();
      await proposalFactory.create(
        {
          type: PROPOSALS.MEMBER_ADMITTANCE,
        },
        { transient: { common, proposer: newMember } }
      );
      const governance = await getCommonGovernance(common.id);
      assert(governance, "Governance must exist");
      /**
       * Act: create a proposal to add the member to a circle.
       */
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.ASSIGN_CIRCLE,
          args: {
            circleId: governance.circles[1]?.id,
            userId: newMember.uid,
          },
        },
        { transient: { common, proposer: owner } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      /**
       * Assert: the proposal was created successfully.
       */
      expect(res.status).toBe(200);
    });

    it("Can create proposal of type REMOVE_CIRCLE", async () => {
      /**
       * Setup: create a new member and add them to the common.
       * Then execute the proposal action ASSIGN_CIRCLE to add the member to a circle.
       */
      const newMember = await userFactory.create();
      const governance = await getCommonGovernance(common.id);
      assert(governance, "Governance must exist");
      const testCircleId = governance.circles[1]?.id;
      await proposalFactory.create(
        {
          type: PROPOSALS.MEMBER_ADMITTANCE,
        },
        { transient: { common, proposer: newMember } }
      );
      const auth = await signInUser(owner.email, owner.password);
      const assignCirclePayload = proposalFactory.build(
        {
          type: PROPOSALS.ASSIGN_CIRCLE,
          args: {
            circleId: testCircleId,
            userId: newMember.uid,
          },
        },
        { transient: { common } }
      );
      await api
        .post(ApiEndpoints.ExecuteProposalAction, assignCirclePayload, {
          headers: {
            Authorization: `${auth.idToken}`,
          },
          validateStatus: (status) => status === 200,
        })
        .catch((err) => {
          throw new Error(err.response.data.error);
        });
      await flushTriggers();

      /**
       * Act: create a proposal to remove the member from the circle.
       */
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.REMOVE_CIRCLE,
          args: {
            circleId: testCircleId,
            userId: newMember.uid,
          },
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();

      /**
       * Assert: the proposal was created successfully.
       */
      expect(res.status).toBe(200);
    });

    /**
     * The governance template does not allow CREATE_CIRCLE
    it("Can create proposal of type CREATE_CIRCLE", async () => {
      const auth = await signInUser(owner.email, owner.password);
      const payload = proposalFactory.build(
        {
          type: PROPOSALS.CREATE_CIRCLE,
        },
        { transient: { common } }
      );
      const res = await api.post(ApiEndpoints.CreateProposal, payload, {
        headers: {
          Authorization: `${auth.idToken}`,
        },
      });
      await flushTriggers();
      console.log(res.data.error)

      expect(res.status).toBe(200);
    });
    */
  });
});
