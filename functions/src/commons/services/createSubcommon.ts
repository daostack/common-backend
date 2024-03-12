import {
  EVENT_TYPES,
  COMMON_REGISTERED,
  COMMON_STATE,
  CURRENCIES,
} from "../../shared/enums";
import { commonsDb } from "../db/common";
import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";
import { governanceService } from "../../governance/services";
import { getRootCommonForCommon } from "../business/getRootCommonForCommon";
import {
  CreateSubcommonActionArgs,
  GovernanceTemplate,
} from "../../shared/schemas";
import { Governance } from "../../shared/interfaces";
import { TransactionManagerOperationConfig, createEvent } from "../../util";
import { setupNotionIntegration } from "./setupNotionIntegration";

export const createSubcommon = async (
  payload: {
    subcommonDefinition: Omit<
      CreateSubcommonActionArgs["subcommonDefinition"],
      "commonId"
    >;
    governanceTemplate: GovernanceTemplate;
    userId: string;
    parent: {
      commonId: string;
      governance: Governance;
    };
  },
  dbConfig: TransactionManagerOperationConfig
) => {
  const {
    userId,
    governanceTemplate,
    subcommonDefinition: {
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
      notion,
    },
    parent,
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
      },
      hasPublicItems: false,
      rootCommonId,
    },
    dbConfig
  );

  const structuredGovernance = await validatedAnCreateGovernance(
    common.id,
    governanceTemplate,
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

  if (notion) {
    await setupNotionIntegration(
      {
        commonId: common.id,
        token: notion.token,
        databaseId: notion.databaseId,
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
