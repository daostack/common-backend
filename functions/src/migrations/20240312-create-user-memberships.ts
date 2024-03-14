import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember, UserMemberships } from "../shared/interfaces";
import { userMembershipsDb } from "../users/db/memberships/UserMembershipsDb";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransactionBatch,
} from "../util";

const migration = async () => {
  const mmbershipDocs = (await db.collectionGroup(SUBCOLLECTIONS.Members).get())
    .docs;

  const data = mmbershipDocs.reduce<Record<string, UserMemberships>>(
    (acc, membershipDoc) => {
      const commonMember = membershipDoc.data() as CommonMember;
      const commonId = membershipDoc.ref.parent.parent?.id;
      if (!commonId) return acc;
      acc[commonMember.userId] = {
        ...acc[commonMember.userId],
        id: commonMember.userId,
        commons: {
          ...acc[commonMember.userId]?.commons,
          [commonId]: {
            circleIds: commonMember.circleIds,
            memberId: commonMember.id,
          },
        },
      };
      return acc;
    },
    {}
  );

  await runManagerTransactionBatch(async (manager) => {
    const dbConfig: DbOperationConfig = {
      type: DbOperationType.TransactionManager,
      manager,
    };
    await Promise.all(
      Object.entries(data).map(async ([userId, memberships]) => {
        await userMembershipsDb.add(userId, memberships, dbConfig);
      })
    );
  });
};

(async () => await migration())();
