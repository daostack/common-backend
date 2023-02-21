import { expect } from "chai";

import { Circle, Common, Governance } from "../shared";
import { GovernanceCirclesHelper } from "../util";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice, bob, charlie, dan } from "./utils/mocked.users";
import { initCommon } from "./utils/init";
import { addMemberToCircle, getCommonMembers } from "./utils/members";

describe("proposals", () => {
  const httpAlice = new HttpConnector(alice);
  // const httpBob = new HttpConnector(bob);
  // const httpCharlie = new HttpConnector(charlie);
  // const httpDan = new HttpConnector(dan);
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

    /** add dan as supporter */
    await addMemberToCircle(
      { circleId: supportersCircle.id, commonId: common.id, userId: dan.uid },
      httpAlice
    );
  });

  it("created the common", async () => {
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
});
