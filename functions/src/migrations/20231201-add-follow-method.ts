import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember } from "../shared/interfaces";

const migration = async () => {
  const commons = await CommonsCollection.get();
  const rootCommons = commons.docs.filter(
    (common) => !common.data().directParent
  );
  const rootCommonIds = new Set(rootCommons.map((common) => common.id));
  const membershipDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.Members).get()
  ).docs;

  await Promise.all(
    membershipDocs.map(async (membershipDoc) => {
      const member = membershipDoc.data() as CommonMember;
      if (member.followMethod) {
        return;
      }
      const commonId = membershipDoc.ref.parent.parent?.id;
      if (!commonId) {
        return;
      }
      const followMethod: CommonMember["followMethod"] = rootCommonIds.has(
        commonId
      )
        ? "action"
        : "hierarchy";
      await membershipDoc.ref.update({ followMethod });
    })
  );
};

(async () => await migration())();
