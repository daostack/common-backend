import { MutePayload } from "../../shared/types";
import { DbOperationType, runManagerTransaction } from "../../util";
import { unfollowByCommonIds } from "../business/unfollowByCommonIds";
import { unfollow } from "./unfollow";

export const mute = async (payload: MutePayload) => {
  const { userId, commonId } = payload;
  await unfollow({ userId, commonId });
  await runManagerTransaction(async (manager) => {
    const dbConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    } as const;
    await unfollowByCommonIds(userId, [commonId], dbConfig);
  });
};
