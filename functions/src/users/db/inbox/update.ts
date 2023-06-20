import { InboxItem } from "../../../shared/interfaces";
import { InboxItemsSubcollection } from "./InboxCollection";

export const update = async ({
  itemId,
  userId,
  updatedAt,
}: Pick<InboxItem, "itemId" | "updatedAt"> & { userId: string }) => {
  if (!userId || !itemId || !updatedAt) return undefined;

  const inboxItemUpdate = { itemId, updatedAt };

  await Promise.all(
    (
      await InboxItemsSubcollection(userId).where("itemId", "==", itemId).get()
    ).docs.map(async (object) =>
      object.ref.set(inboxItemUpdate, { merge: true })
    )
  );

  return inboxItemUpdate;
};
