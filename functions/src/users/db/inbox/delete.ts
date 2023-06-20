import { InboxItemsSubcollection } from "./InboxCollection";

export const deleteInboxItem = async (userId: string, itemId: string) => {
  if (!itemId) return undefined;
  if (!userId) return undefined;

  logger.notice(`deleteInboxItem ID: ${itemId}`);

  const inboxItems = (
    await InboxItemsSubcollection(userId).where("itemId", "==", itemId).get()
  ).docs;

  await Promise.all(inboxItems.map(async (item) => item.ref.delete()));
};
