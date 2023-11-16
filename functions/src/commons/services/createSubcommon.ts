import { createEvent } from "../../util";
import {
  EVENT_TYPES,
  COMMON_REGISTERED,
  COMMON_STATE,
  CURRENCIES,
} from "../../shared/enums";
import { commonsDb } from "../db/common";

import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";

import { addCommonMember } from "../business";
import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";
import { CreateSubCommonPayload } from "../../shared/schemas";
import { governanceService } from "../../governance/services";
import { findGovCircleWithIndex } from "../../util/helpers";
import { governanceDb } from "../../governance/db";
import { getProjectTemplate } from "../../util/templates";
import { getRootCommonForCommon } from "../business/getRootCommonForCommon";

export const createSubcommon = async (payload: CreateSubCommonPayload) => {
  const {
    userId,
    circleId,
    commonId,
    name,
    image,
    byline,
    description,
    links,
    unstructuredRules,
    gallery,
    video,
    tags,
    spaceType,
  } = payload;

  const rootCommonId = (await getRootCommonForCommon(commonId))?.id;

  const common = await commonsDb.add({
    name,
    image,
    byline,
    description,
    founderId: userId,
    searchable: false,
    links,
    gallery,
    video,
    tags,
    spaceType,
    raised: { amount: 0, currency: CURRENCIES.ILS },
    balance: { amount: 0, currency: CURRENCIES.ILS },
    reservedBalance: { amount: 0, currency: CURRENCIES.ILS },
    proposalCount: 0,
    discussionCount: 0,
    messageCount: 0,
    memberCount: 0,
    register: COMMON_REGISTERED.NA,

    state: COMMON_STATE.ACTIVE,
    governanceId: null,
    score: 0,

    directParent: {
      commonId,
      circleId,
    },
    hasPublicItems: false,
    rootCommonId,
  });

  const structuredGovernance = await validatedAnCreateGovernance(
    common.id,
    getProjectTemplate(),
    unstructuredRules
  );

  const governance = await governanceService.create(structuredGovernance);

  const circleIds = Object.values(governance.circles).map(
    (circle) => circle.id
  );

  const parentGovernance = await governanceDb.get({ commonId }, true);

  findGovCircleWithIndex(parentGovernance.circles, circleId);

  const parentCommonCircleMembers = (
    await CommonMembersSubcollection(commonId)
      .where("circleIds", "array-contains", circleId)
      .get()
  ).docs.map((mod) => mod.data());

  const commonMembersToAdd = [
    ...new Set([
      ...parentCommonCircleMembers.map((member) => member.userId),
      common.founderId,
    ]),
  ];

  await Promise.all(
    commonMembersToAdd.map(async (uid) => {
      await addCommonMember(common, governance, uid, circleIds, true);
    })
  );

  await commonsDb.update(
    { memberCount: parentCommonCircleMembers.length },
    common.id
  );

  await createEvent({
    userId,
    objectId: common.id,
    type: EVENT_TYPES.COMMON_CREATED,
  });

  return {
    ...common,
    memberCount: parentCommonCircleMembers.length,
    governanceId: governance.id,
  };
};
