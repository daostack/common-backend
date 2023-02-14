import { expect } from "chai";

import { Common } from "../shared/interfaces/commons/Common";
import { Governance } from "../shared/interfaces/governance/Governance";

import { createProject } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice } from "./utils/mocked.users";
import { initCommon } from "./utils/init";

describe.only("proposals", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let common: Common;
  let commonGovernance: Governance;

  before(async () => {
    const { common: _common, governance: _governance } = await initCommon(
      { name: COMMON_NAME },
      httpAlice
    );

    common = _common;
    commonGovernance = _governance;

    // const proposal = await createNewProjectProposal();
  });

  it("created the common", async () => {
    expect(common.name).to.be.eq(COMMON_NAME);
  });

  describe("create project as action", () => {
    const PROJECT_NAME = "Development";
    let project: Common;

    before(async () => {
      const circle = commonGovernance.circles[0];
      if (!circle) throw new Error("circle undefined");

      project = await createProject(
        { name: PROJECT_NAME, commonId: common.id, circleId: circle.id },
        httpAlice
      );
    });

    it("created the project", () => {
      expect(project).to.not.be.undefined;
      expect(project.name).to.be.eq(PROJECT_NAME);
    });
  });
});
