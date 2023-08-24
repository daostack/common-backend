import { isNil } from "lodash";
import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import { commonsDb } from "../db/common";
import { CommonMembersSubcollectionDb } from "../db/commonMembers";
import { autoJoinChildrenCircles } from "../business/autoJoinChildrenCircles";

export const onCommonCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.COMMON_CREATED }
) => {
  const { objectId: commonId } = event;

  if (isNil(commonId)) return;

  const common = await commonsDb.get(commonId, false);
  if (!common) return;

  const parentCommonId = common?.directParent?.commonId;
  if (parentCommonId) {
    const parentCommonMembers = await CommonMembersSubcollectionDb.getMany(
      {
        commonId: parentCommonId,
      },
      false
    );

    for (const member of parentCommonMembers) {
      await autoJoinChildrenCircles(parentCommonId, member.userId);
    }
  }
};
