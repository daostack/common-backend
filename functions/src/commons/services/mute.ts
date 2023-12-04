import { CommonMember } from "../../shared/interfaces";
import { TransactionManagerOperationConfig } from "../../util";
import { unfollowByCommonIds } from "../business/unfollowByCommonIds";
import { unfollow } from "./unfollow";

export const mute = async (
  payload: {
    commonMember: CommonMember;
    commonId: string;
  },
  dbConfig: TransactionManagerOperationConfig
) => {
  const { commonMember, commonId } = payload;
  await unfollow({ commonMember, commonId, followMethod: "action" }, dbConfig);
  await unfollowByCommonIds(commonMember.userId, [commonId], dbConfig);
};
