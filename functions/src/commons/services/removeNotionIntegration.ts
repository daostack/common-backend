/* eslint-disable import/no-internal-modules */
import { TransactionManagerOperationConfig, updateOperation } from "../../util";
import { RemoveNotionIntegrationPayload } from "../../shared/schemas";
import { CommonNotionIntegrationCollection } from "../db/commonNotionIntegration";
import { commonsDb } from "../db/common";
import { commonNotionIntegrationSecretDb } from "../db/commonNotionIntegrationSecret";
import { FieldValue } from "firebase-admin/firestore";
import { discussionDb } from "../../discussion/db";
import { discussionCollection } from "../../discussion/db/discussion/discussionCollection";
import { db } from "../../settings";

export const removeNotionIntegration = async (
  payload: RemoveNotionIntegrationPayload,
  dbConfig: TransactionManagerOperationConfig
) => {
  const { commonId } = payload;

  await commonNotionIntegrationSecretDb.delete({ id: commonId }, dbConfig);

  await commonsDb.update(
    {
      spaceType: "regular",
      notion: FieldValue.delete(),
    },
    commonId,
    undefined,
    dbConfig
  );

  const discussions = await discussionDb.getDiscussions({ commonId }, dbConfig);
  await Promise.all(
    discussions.map(async (discussion) => {
      await updateOperation(dbConfig, discussionCollection.doc(discussion.id), {
        [`notionByCommon.${commonId}`]: FieldValue.delete(),
      });
    })
  );

  await db.recursiveDelete(CommonNotionIntegrationCollection.doc(commonId));
};
