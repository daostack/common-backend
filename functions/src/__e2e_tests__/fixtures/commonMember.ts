import { Factory } from "fishery";
import { CommonMember } from "../../shared/interfaces";
import { faker } from "@faker-js/faker";
import { ApiEndpoints, api } from "../api";
import { CreatedFirebaseUser, firebaseUserFactory } from "./firebaseUser";
import { flushTriggers, signInUser } from "../utils/firebase";
import { CreatedCommon } from "./common";
import { userFactory } from "./user";
import { ACTIONS } from "../../shared/enums";
import { getCommonGovernance, getCommonMemberByUser } from "../database";
import { AxiosError } from "axios";

export type CommonMemberFactoryObject = {
  user: CreatedFirebaseUser;
  circleId?: string;
};
export type CreatedCommonMember = CommonMember & {
  user: CreatedFirebaseUser;
};
export const commonMemberFactory = Factory.define<
  CommonMemberFactoryObject,
  { common: CreatedCommon; admin: CreatedFirebaseUser },
  CreatedCommonMember
>(({ onCreate, transientParams, associations }) => {
  onCreate(async (obj) => {
    const { admin, common } = transientParams;
    if (!admin || !common) throw new Error("Admin is required to add common member");

    let user = obj.user;
    if (user.uid === "") {
      user = await userFactory.create(user);
    }
    let circleId = obj.circleId;
    if (!circleId) {
      const governance = await getCommonGovernance(common.id);
      if (!governance) throw new Error("Common has no governance");
      // Partial hack: Assign circle to add user to common works with circle 1 and 2
      const contributorCircleId = governance.circles?.[1]?.id;
      if (!contributorCircleId) throw new Error("Common has no circle");
      circleId = contributorCircleId;
    }
    const auth = await signInUser(admin.email, admin.password);
    await api
      .post(
        ApiEndpoints.ExecuteProposalAction,
        {
          type: ACTIONS.ASSIGN_CIRCLE,
          args: {
            circleId,
            commonId: common.id,
            userId: user.uid,
          },
        },
        {
          headers: {
            Authorization: `${auth.idToken}`,
          },
          validateStatus: (status) => status === 200,
        },
      )
      .catch((err: AxiosError) => {
        console.log(err.response?.data);
        throw new Error("Failed to add member");
      });

    await flushTriggers();
    const member = await getCommonMemberByUser(common.id, user.uid);
    if (!member) throw new Error("Member was not created");
    return {
      ...member,
      user,
    };
  });

  const user = associations.user || {
    ...firebaseUserFactory.build(),
    uid: "",
    kind: faker.string.alpha(),
  };

  return {
    user,
  };
});

commonMemberFactory.build;
