import {
  DocumentSnapshot,
  QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums";
import { Common } from "../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../commons/db/commonMembers";
import { getMembershipsWithProjectFeedObject } from "../commons/business/incrementMemberStreamCounts";
import { DbOperationType } from "../util";
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";

const migration = async () => {
  const userId = undefined;
  const commonDocs = (await db.collection(COLLECTIONS.Commons).get())
    .docs as QueryDocumentSnapshot<Common>[];
  const rootCommonDocs = commonDocs.filter((doc) => !doc.data().directParent);
  const childrenByCommonId = new Map(
    commonDocs.map((doc) => [
      doc.id,
      commonDocs.filter(
        (childDoc) => childDoc.data().directParent?.commonId === doc.id
      ),
    ])
  );

  async function postOrderPopulateStreamCounts(
    commonDoc: DocumentSnapshot<Common>
  ) {
    const children = childrenByCommonId.get(commonDoc.id) || [];
    await Promise.all(
      children.map(async (child) => {
        await postOrderPopulateStreamCounts(child);
      })
    );
    const common = commonDoc.data();
    if (!common?.id) {
      return;
    }
    const commonId = common.id;
    const [membersMemberships] = await Promise.all([
      CommonMembersSubcollectionDb.getMany({
        commonId,
        userId,
      }).then((members) => {
        return Promise.all(
          members.map(async (member) => {
            const memberships = await getMembershipsWithProjectFeedObject(
              {
                member,
                commonId,
              },
              {
                type: DbOperationType.NonAtomic,
              }
            );

            return {
              member,
              memberships,
            };
          })
        );
      }),
    ]);
    await Promise.all(
      membersMemberships.map(async ({ memberships }) => {
        await Promise.all(
          memberships.map(async (membership) => {
            console.log(
              `Resetting stream counts for member ${membership.member.id} in common ${commonId}`
            );
            await CommonMembersSubcollection(membership.commonId)
              .doc(membership.member.id)
              .update({
                allStreamsUnreadCount: 0,
                streamsUnseenCount: 0,
                streamsUnreadCount: 0,
                unreadCountByStream: {},
                streamsUnreadCountByProjectStream: {},
                unreadCountByProjectStream: {},
              });
          })
        );
      })
    );
  }

  await Promise.all(
    rootCommonDocs.map(async (rootCommonDoc) => {
      await postOrderPopulateStreamCounts(rootCommonDoc);
    })
  );
};

(async () => await migration())();
