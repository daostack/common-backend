import { getRootCommonForCommon } from "../commons/business/getRootCommonForCommon";
import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums";
import { Common } from "../shared/interfaces";

const migration = async () => {
  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs.map(
    (doc) => doc.data() as Common
  );

  const batch = db.batch();

  await Promise.all(
    commons.map(async (common) => {
      if (common.directParent?.commonId) {
        const rootCommonId = await getRootCommonForCommon(
          common.directParent.commonId
        );

        batch.update(db.collection(COLLECTIONS.Commons).doc(common.id), {
          rootCommonId,
        });
      }
    })
  );

  await batch.commit();
};

(async () => await migration())();
