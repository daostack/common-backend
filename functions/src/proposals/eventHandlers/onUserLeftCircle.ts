import { CommonsCollection } from "../../commons/db/common/CommonsCollection";
import { commonsServices } from "../../commons/services";
import { EVENT_TYPES } from "../../shared/enums";
import { Common, IEvent } from "../../shared/interfaces";
import { genericWhere } from "../../util";

export const onUserLeftCircle = async (
  event: Omit<IEvent, "type"> & {
    type: EVENT_TYPES.USER_LEFT_CIRCLE;
  }
) => {
  const [_commonId, _memberId, circleId] = event.objectIds || [];
  if (!circleId || !event.userId) return;

  const subCommon = await genericWhere<Common>(CommonsCollection, {
    directParent: { circleId },
  });

  if (subCommon.length) {
    await commonsServices.leave({
      userId: event.userId,
      commonId: subCommon[0].id,
    });
  }
};
