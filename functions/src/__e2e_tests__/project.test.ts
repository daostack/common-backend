import { expect } from "chai";

import {
  createProject,
  CreateProjectResult,
} from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice } from "./utils/mocked.users";
import { initCommon, InitResult } from "./utils/init";

describe("projects", () => {
  const COMMON_NAME = "My Common";
  const httpAlice = new HttpConnector(alice);

  let commonDetails: InitResult;

  before(async () => {
    commonDetails = await initCommon({ name: COMMON_NAME }, httpAlice);
  });

  it("created the common", async () => {
    expect(commonDetails.circles.leaders).to.not.be.undefined;
    expect(commonDetails.common.name).to.be.eq(COMMON_NAME);
  });

  describe("create project as action", () => {
    const PROJECT_NAME = "Development";
    let projectCreate: CreateProjectResult;

    before(async () => {
      projectCreate = await createProject(
        commonDetails.common.id,
        { subcommonDefinition: { name: PROJECT_NAME } },
        commonDetails.circles.leaders.id,
        httpAlice
      );
    });

    it("created the project", () => {
      expect(projectCreate).to.not.be.undefined;
      expect(projectCreate.circleProjectSubcommon.name).to.be.eq(PROJECT_NAME);
    });
  });
});
