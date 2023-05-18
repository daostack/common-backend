import { expect } from "chai";

import {
  Circle,
  Common,
  Governance,
  MemberAdmittance,
} from "../shared/interfaces";
import { GovernanceCirclesHelper } from "../util";

/** initialize firebase admin in test mode */
import "./index.test";
import { httpAlice, httpCharlie, httpDan } from "./setup";
import { shouldFail } from "./utils/general";
import { initCommon } from "./utils/init";
import { addMemberToCircle, getCommonMembers } from "./utils/members";
import { alice, bob, charlie, dan } from "./utils/mocked.users";
import { createNewMemberProposal, voteOnProposal } from "./utils/proposals";
import { VOTE_OUTCOME } from "../shared/enums";

const logger = (global as any).logger;

describe.only("proposals", () => {
  const MEMBERS = [alice, bob, charlie, dan];

  let common: Common;
  let governance: Governance;

  // let leadersCircle: Circle;
  let teamCircle: Circle;
  let supportersCircle: Circle;

  before(async () => {
    const { common: _common, governance: _governance } = await initCommon(
      {},
      httpAlice
    );

    common = _common;
    governance = _governance;

    // leadersCircle = GovernanceCirclesHelper.findByNameThrows(
    //   governance.circles,
    //   "Leaders"
    // );

    teamCircle = GovernanceCirclesHelper.findByNameThrows(
      governance.circles,
      "Team"
    );

    supportersCircle = GovernanceCirclesHelper.findByNameThrows(
      governance.circles,
      "Supporters"
    );

    /** add bob as team */
    await addMemberToCircle(
      { circleId: teamCircle.id, commonId: common.id, userId: bob.uid },
      httpAlice
    );

    /** add charlie as supporter */
    await addMemberToCircle(
      {
        circleId: supportersCircle.id,
        commonId: common.id,
        userId: charlie.uid,
      },
      httpAlice
    );
  });

  it("created the common with members", async () => {
    const members = await getCommonMembers(common.id);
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
      proposal = await createNewMemberProposal(common.id, {}, httpDan);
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
