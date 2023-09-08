import { Timestamp } from "firebase-admin/firestore";
export interface CommonMember {
  readonly id: string;
  readonly userId: string;
  rulesAccepted: boolean;
  joinedAt: Timestamp;
  circleIds: string[];
  isFollowing: boolean;
  // Streams with unread messages or marked as unseen
  streamsUnreadCount: number;
  // Streams marked as unseen
  streamsUnseenCount: number;
  allStreamsUnreadCount: number;
  unreadCountByStream: Record<string, number>;
  streamsUnreadCountByProjectStream: Record<string, number>;
  unreadCountByProjectStream: Record<string, number>;
}
