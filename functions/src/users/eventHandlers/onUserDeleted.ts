import { leave } from "../../commons/services/leave";
import { db } from "../../settings";
import { EVENT_TYPES, SUBCOLLECTIONS } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";

export const onUserDeleted = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.USER_DELETED }
) => {
  const userId = event.objectId;
  if (!userId) return;
  const commonsUserMemberAt = (
    await db
      .collectionGroup(SUBCOLLECTIONS.Members)
      .where("userId", "==", userId)
      .get()
  ).docs.map((ref) => ref.ref.path.split("/")[1]);

  await Promise.all(
    commonsUserMemberAt.map(async (commonId) => {
      await leave({ commonId, userId });
    })
  );
};
