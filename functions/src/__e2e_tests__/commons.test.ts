import { expect } from "chai";

import { Common } from "../shared/interfaces/commons/Common";
import { Governance } from "../shared/interfaces/governance/Governance";

import { createCommon, createProject } from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice } from "./utils/mocked.users";
import { getGovernance } from "./utils/governance";

describe.only("common", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let common: Common;
  let commonGovernance: Governance;

  before(async () => {
    common = await createCommon({ name: COMMON_NAME }, httpAlice);
    const governance = await getGovernance(common.id);

    if (governance === null) throw new Error("Governance not found");

    commonGovernance = governance;
  });

  it("create", async () => {
    expect(common.name).to.be.eq(COMMON_NAME);
  });

  describe("create project", () => {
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

    it("created it", () => {
      expect(project).to.not.be.undefined;
      expect(project.name).to.be.eq(PROJECT_NAME);
    });
  });
});
