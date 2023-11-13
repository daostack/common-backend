import { commonsDb } from "../commons/db/common";
import { CommonFeedSubcollection } from "../commons/db/commonFeed/CommonFeedSubcollection";
import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums";
import { CommonMember, FeedObjectTypes } from "../shared/interfaces";
import { feedItemFollowsDb } from "../users/db/feedItemFollows";
import {
  AlreadyExistsError,
  DbOperationType,
  runManagerTransaction,
  whereOperation,
} from "../util";

const migration = async () => {
  const membershipDocs = (
    await db.collectionGroup(SUBCOLLECTIONS.Members).get()
  ).docs.filter((doc) => doc.data().isFollowing === true);

  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await Promise.all(
      membershipDocs.map(async (membershipDoc) => {
        const { userId } = membershipDoc.data() as CommonMember;
        const commonId = membershipDoc.ref.parent.parent?.id as string;
        const common = await commonsDb.get(commonId, false, dbConfig);
        if (!common?.directParent?.commonId) return;

        const projectFeedItem = await whereOperation(
          dbConfig,
          CommonFeedSubcollection(common.directParent.commonId)
            .where("data.type", "==", FeedObjectTypes.Project)
            .where("data.id", "==", commonId)
        ).then((querySnapshot) => querySnapshot.docs[0]?.data());

        if (!projectFeedItem) return;

        try {
          await feedItemFollowsDb.add(
            {
              pushSubscribed: true,
              emailSubscribed: true,
              feedItemId: projectFeedItem.id,
              commonId: common.directParent.commonId,
              type: projectFeedItem.data.type,
            },
            userId,
            dbConfig
          );
          console.log("added follow for", projectFeedItem.id, userId);
        } catch (error) {
          if (!(error instanceof AlreadyExistsError)) {
            throw error;
          }
        }
      })
    );
  });
};

(async () => await migration())();
