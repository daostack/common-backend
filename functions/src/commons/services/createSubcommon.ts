import { TransactionManagerOperationConfig, createEvent } from "../../util";
import {
  EVENT_TYPES,
  COMMON_REGISTERED,
  COMMON_STATE,
  CURRENCIES,
} from "../../shared/enums";
import { commonsDb } from "../db/common";

import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";

import { governanceService } from "../../governance/services";
import { getProjectTemplate } from "../../util/templates";
import { getRootCommonForCommon } from "../business/getRootCommonForCommon";
import { Governance } from "../../shared/interfaces";
import { setupNotionIntegration } from "./setupNotionIntegration";
import { CreateProjectActionArgs } from "../../shared/schemas";

export const createSubcommon = async (
  payload: Omit<CreateProjectActionArgs["subcommonDefinition"], "commonId"> & {
    userId: string;
    circleId: string;
    parent: {
      commonId: string;
      governance: Governance;
    };
  },
  dbConfig: TransactionManagerOperationConfig
) => {
  const {
    userId,
    circleId,
    parent,
    name,
    image,
    byline,
    description,
    links,
    unstructuredRules,
    listVisibility,
    gallery,
    video,
    tags,
    spaceType,
  } = payload;

  const rootCommonId = (await getRootCommonForCommon(parent.commonId, dbConfig))
    ?.id;

  const common = await commonsDb.add(
    {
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
      listVisibility,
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
        commonId: parent.commonId,
        circleId,
      },
      hasPublicItems: false,
      rootCommonId,
    },
    dbConfig
  );

  const structuredGovernance = await validatedAnCreateGovernance(
    common.id,
    getProjectTemplate(),
    unstructuredRules
  );

  const governance = await governanceService.create(
    structuredGovernance,
    dbConfig
  );

  await createEvent(
    {
      userId,
      objectId: common.id,
      type: EVENT_TYPES.COMMON_CREATED,
    },
    dbConfig
  );

  if (payload.notion) {
    await setupNotionIntegration(
      {
        commonId: common.id,
        token: payload.notion.token,
        databaseId: payload.notion.databaseId,
      },
      dbConfig
    );
  }

  return [
    {
      ...common,
      governanceId: governance.id,
    },
    governance,
  ] as const;
};
