// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { db } from "../settings";
import { COLLECTIONS, COMMON_STATE, SUBCOLLECTIONS } from "../shared/enums";
import { v4 } from "uuid";
import {
  Common,
  CommonFeedObject,
  FeedObjectTypes,
} from "../shared/interfaces";
import { Timestamp } from "firebase-admin/firestore";

const migration = async () => {
  const commons = (await db.collection(COLLECTIONS.Commons).get()).docs;

  await Promise.all(
    commons.map(async (commonRef) => {
      const common = commonRef.data() as Common;
      const parentCommonId = common.directParent?.commonId;
      if (!parentCommonId || common.state === COMMON_STATE.INACTIVE) return;

      const { founderId, createdAt } = common;

      const id = v4();

      const commonFeedObjectDoc: CommonFeedObject = {
        isDeleted: false,
        updatedAt: Timestamp.now(),
        id,
        userId: founderId,
        createdAt: createdAt,
        data: {
          type: FeedObjectTypes.Project,
          id: common.id,
          discussionId: null,
        },
        circleVisibility: [],
      };

      const existingCommonFeedObject = await db
        .collection(COLLECTIONS.Commons)
        .doc(parentCommonId)
        .collection(SUBCOLLECTIONS.CommonFeed)
        .where("data.id", "==", common.id)
        .where("data.type", "==", FeedObjectTypes.Project)
        .get();

      if (existingCommonFeedObject.docs.length > 0) {
        console.log(
          `CommonFeedObject for common ${common.id} already exists in parent common ${parentCommonId}`
        );
      } else {
        console.log(
          `Creating CommonFeedObject for common ${common.id} in parent common ${parentCommonId}`
        );
        await db
          .collection(COLLECTIONS.Commons)
          .doc(parentCommonId)
          .collection(SUBCOLLECTIONS.CommonFeed)
          .doc(id)
          .set(commonFeedObjectDoc);
      }
    })
  );
};

(async () => await migration())();
