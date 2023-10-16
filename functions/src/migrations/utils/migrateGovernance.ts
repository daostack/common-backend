import { commonsDb } from "../../commons/db/common";
import { validatedAnCreateGovernance } from "../../governance/business/validatedAnCreateGovernance";
import { governanceDb } from "../../governance/db";
import { governanceService } from "../../governance/services";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { db } from "../../settings";
import { COLLECTIONS } from "../../shared/enums";
import { getGovernanceMVPTemplate } from "../../util/templates";
import { DbOperationType } from "../../util";

const migration = async (commonId: string) => {
  const common = await commonsDb.get(commonId, true);

  const oldGov = await governanceDb.get({ commonId: common.id }, true);

  const unstructuredRules = Object.entries(oldGov.unstructuredRules).map(
    ([_id, { title, definition }]) => {
      return { title, definition };
    }
  );

  const newGov = await validatedAnCreateGovernance(
    common.id,
    getGovernanceMVPTemplate(),
    unstructuredRules
  );

  const circleIds = Object.values(newGov.circles).map((circle) => circle.id);

  await governanceService.create(newGov);

  const dbConfig = { type: DbOperationType.NonAtomic } as const;
  await Promise.all(
    (
      await CommonMembersSubcollectionDb.getMany({ commonId: common.id }, true)
    ).map(async (member) => {
      return await CommonMembersSubcollectionDb.update(
        {
          commonMemberId: member.id,
          commonId: common.id,
          update: { circleIds },
        },
        dbConfig
      );
    })
  );

  await db.collection(COLLECTIONS.Governance).doc(oldGov.id).delete();
};

(async () => await migration(""))();
