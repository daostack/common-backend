import { InboxItem } from "../../../shared/interfaces";

export const getUniqueIndexId = (type: InboxItem["type"], itemId: string) =>
  `${type}_${itemId}`;
