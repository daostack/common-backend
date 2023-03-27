import { expect } from "chai";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice, bob, charlie } from "./utils/mocked.users";
import { initCommon, InitResult } from "./utils/init";
import { addMemberToCircle, getCommonMembers } from "./utils/members";
import { httpBob } from "./setup";
import { leaveCommon } from "./utils/common";

describe("common", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let commonDetails: InitResult;

  before(async () => {
    commonDetails = await initCommon({ name: COMMON_NAME }, httpAlice);
  });

  it("create", async () => {
    expect(commonDetails.common.name).to.be.eq(COMMON_NAME);
    expect(commonDetails.common.governanceId).to.not.be.null;
    expect(commonDetails.governance.commonId).to.be.eq(commonDetails.common.id);
  });

  describe("add members", () => {
    before(async () => {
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
    });

    describe("member leaves", () => {
      before(async () => {
        await leaveCommon(commonDetails.common.id, httpBob);
      });

      it("left", async () => {
        const members = await getCommonMembers(commonDetails.common.id);
        expect(members).to.have.length(2);
      });
    });
  });
});
