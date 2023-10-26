import { Timestamp } from "firebase-admin/firestore";
import { string, object, InferType } from "yup";

export const PINNED_LIMIT = 7;

export const PIN_FEED_ITEM = "PIN_FEED_ITEM";
export const UNPIN_FEED_ITEM = "UNPIN_FEED_ITEM";

export const pinOrUnpinFeedItem = object({
  pinOrUnpin: string()
    .oneOf([PIN_FEED_ITEM, UNPIN_FEED_ITEM])
    .defined()
    .required(),

  commonId: string().uuid().required(),

  feedObjectId: string().uuid().required(),

  userId: string().required(),
});

export type PinOrUnpinFeedItem = InferType<typeof pinOrUnpinFeedItem>;

export interface PinnedFeedItem {
  feedObjectId: string;
  pinnedAt: Timestamp;
}
