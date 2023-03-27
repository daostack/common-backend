import { expect } from "chai";

import {
  createProject,
  CreateProjectResult,
  leaveCommon,
} from "./utils/common";

/** initialize firebase admin in test mode */
import "./index.test";
import { HttpConnector } from "./http.connector";
import { alice, bob } from "./utils/mocked.users";
import { initCommon, InitResult } from "./utils/init";
import { addUserToProject } from "./utils/projects";
import { getCommonMembers } from "./utils/members";
import { httpBob } from "./setup";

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

    describe("add member to project", () => {
      before(async () => {
        await addUserToProject(
          projectCreate.circleProjectSubcommon.id,
          bob.uid,
          httpAlice,
          httpBob
        );
      });

      it("added the member", async () => {
        const members = await getCommonMembers(
          projectCreate.circleProjectSubcommon.id
        );
        expect(members).to.have.length(2);
      });

      describe("leave parent common", () => {
        before(async () => {
          await leaveCommon(commonDetails.common.id, httpBob);
        });

        it("left the project", async () => {
          const members = await getCommonMembers(
            projectCreate.circleProjectSubcommon.id
          );
          expect(members).to.have.length(1);
        });

        it("left the common", async () => {
          const members = await getCommonMembers(commonDetails.common.id);
          expect(members).to.have.length(1);
        });
      });
    });
  });
});
