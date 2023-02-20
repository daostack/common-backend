import { expect } from "chai";

import { Circle, Common, Governance } from "../shared";

import { createProject, CreateProjectResult } from "./utils/common";
import { GovernanceCirclesHelper } from "../util/helpers/GovernanceCirclesHelper";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice } from "./utils/mocked.users";
import { initCommon } from "./utils/init";

describe("proposals", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let common: Common;
  let governance: Governance;
  let leaders: Circle;

  before(async () => {
    const { common: _common, governance: _governance } = await initCommon(
      { name: COMMON_NAME },
      httpAlice
    );

    common = _common;
    governance = _governance;

    const circle = GovernanceCirclesHelper.findByName(
      governance.circles,
      "Leaders"
    );
    if (!circle) {
      throw new Error("Circle not found");
    }
    leaders = circle;
  });

  it("created the common", async () => {
    expect(leaders).to.not.be.undefined;
    expect(common.name).to.be.eq(COMMON_NAME);
  });

  describe("create project as action", () => {
    const PROJECT_NAME = "Development";
    let project: CreateProjectResult;

    before(async () => {
      project = await createProject(
        common.id,
        { subcommonDefinition: { name: PROJECT_NAME } },
        leaders.id,
        httpAlice
      );
    });

    it("created the project", () => {
      expect(project).to.not.be.undefined;
      expect(project.circleProjectSubcommon.name).to.be.eq(PROJECT_NAME);
    });
  });
});
