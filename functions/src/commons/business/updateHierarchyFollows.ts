import { DbOperationConfig } from "../../util";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { follow } from "../services/follow";
import { unfollow } from "../services/unfollow";
import { getSubcommonsByCommonId } from "./getSubcommonsByCommonId";

/**
 * This function is not recursive because it will be called recursively in the follow event handlers
 */
export async function updateHierarchyFollows(
  payload: {
    commonId: string;
    userId: string;
    isFollowing: boolean;
  },
  dbConfig: DbOperationConfig
) {
  const { userId } = payload;
  const subcommons = await getSubcommonsByCommonId(payload.commonId, dbConfig);
  await Promise.all(
    subcommons.map(async (subcommon) => {
      const subcommonMember = await CommonMembersSubcollectionDb.get(
        { userId, commonId: subcommon.id },
        false,
        dbConfig
      );
      if (!subcommonMember) return;
      if (subcommonMember.followMethod === "hierarchy") {
        if (payload.isFollowing) {
          await follow(
            {
              commonMember: subcommonMember,
              commonId: subcommon.id,
              followMethod: "hierarchy",
            },
            dbConfig
          );
        } else {
          await unfollow(
            {
              commonMember: subcommonMember,
              commonId: subcommon.id,
              followMethod: "hierarchy",
            },
            dbConfig
          );
        }
      }
    })
  );
}
