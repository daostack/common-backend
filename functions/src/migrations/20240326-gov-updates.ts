import { FieldValue } from "firebase-admin/firestore";
import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";

const migration = async () => {
  const commons = await CommonsCollection.get().then((commons) =>
    commons.docs.map((doc) => doc.data())
  );
  const rootCommons = commons.filter((common) => !common.directParent);

  const governanceDocs = (await db.collection(COLLECTIONS.Governance).get())
    .docs;

  await Promise.all(
    governanceDocs.map(async (governanceDoc) => {
      const governance = governanceDoc.data();
      if (!rootCommons.some((common) => common.id === governance.commonId)) {
        return;
      }
      await governanceDoc.ref.update({
        "actions.DELETE_COMMON": FieldValue.delete(),
      });
    })
  );
};

(async () => await migration())();
