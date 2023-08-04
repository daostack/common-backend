import * as functions from "firebase-functions";

import { Timestamp } from "firebase-admin/firestore";
import { commonsDb } from "../commons/db/common";
import { CommonsCollection } from "../commons/db/common/CommonsCollection";
import { Common } from "../shared/interfaces";
import { genericWhere } from "../util/db";
import { COMMON_STATE } from "../shared/enums";
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection";
import { num } from "../util/helpers";
import { env } from "../shared/configs";

export const commonScores = functions
  .region(...env.functions.defaultRegion)
  .pubsub.schedule("29 */4 * * *") // every 4 hours at the 29th minute
  .onRun(async () => {
    const commons = await genericWhere<Common>(CommonsCollection, {
      state: COMMON_STATE.ACTIVE,
    });

    for await (const common of commons) {
      const commonMembers = (await CommonMembersSubcollection(common.id).get())
        .docs;

      common.score = 0;
      if (Array.isArray(commonMembers))
        common.score += commonMembers.length * 100;

      common.score += num(common.balance.amount) * 20;
      common.score += num(common.raised.amount) * 5;
      common.score += num(common.proposalCount) * 30;
      common.score += num(common.discussionCount) * 10;
      common.score += num(common.messageCount) * 1;
      if (common.updatedAt?.seconds)
        common.score +=
          ((Timestamp.now().seconds - common.updatedAt.seconds) / 86400) * -100;
      if (common.createdAt?.seconds)
        common.score +=
          ((Timestamp.now().seconds - common.createdAt.seconds) / 86400) * -2;
      common.score = num(Math.floor(common.score));
      await commonsDb.update({ score: common.score }, common.id, false);
    }
  });
