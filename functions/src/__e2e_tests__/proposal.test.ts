import { expect } from "chai";

import { MemberAdmittance, VOTE_OUTCOME } from "../shared";

/** initialize firebase admin in test mode */
import "./index.test";
import { httpAlice, httpCharlie, httpDan } from "./setup";
import { shouldFail } from "./utils/general";
import { initCommon, InitResult } from "./utils/init";
import { addMemberToCircle, getCommonMembers } from "./utils/members";
import { alice, bob, charlie, dan } from "./utils/mocked.users";
import { createNewMemberProposal, voteOnProposal } from "./utils/proposals";

const logger = (global as any).logger;

describe("proposals", () => {
  const MEMBERS = [alice, bob, charlie, dan];

  let commonDetails: InitResult;

  before(async () => {
    commonDetails = await initCommon({}, httpAlice);

    // leadersCircle = GovernanceCirclesHelper.findByNameThrows(
    //   governance.circles,
    //   "Leaders"
    // );

    /** add bob as team */
    await addMemberToCircle(
      {
        circleId: commonDetails.circles.team.id,
        commonId: commonDetails.common.id,
        userId: bob.uid,
      },
      httpAlice
    );

    /** add charlie as supporter */
    await addMemberToCircle(
      {
        circleId: commonDetails.circles.supporters.id,
        commonId: commonDetails.common.id,
        userId: charlie.uid,
      },
      httpAlice
    );
  });

  it("created the common with members", async () => {
    const members = await getCommonMembers(commonDetails.common.id);
    expect(members).to.have.length(3);

    const foundIds = new Set<string>();

    members.forEach((member) => {
      expect(foundIds.has(member.id)).to.be.false;
      expect(MEMBERS.find((_member) => _member.uid === member.userId)).to.not.be
        .undefined;
      foundIds.add(member.id);
    });
  });

  describe("new member proposal", () => {
    let proposal: MemberAdmittance;

    before(async () => {
      proposal = await createNewMemberProposal(
        commonDetails.common.id,
        {},
        httpDan
      );
    });

    it("created the proposal", () => {
      expect(typeof proposal.id === "string").to.be.true;
    });

    describe("charlie should not be able to vote", () => {
      // let vote: Vote;

      before(async () => {
        logger.mute();
        await shouldFail(
          voteOnProposal(
            { proposalId: proposal.id, outcome: VOTE_OUTCOME.APPROVED },
            httpCharlie
          ),
          "message"
        );
        logger.unmute();
      });

      it("failed", () => {
        expect(true).to.be.true;
      });
    });
  });
});
