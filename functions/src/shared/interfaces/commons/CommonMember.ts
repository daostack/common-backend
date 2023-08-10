import { Timestamp } from "firebase-admin/firestore";
export interface CommonMember {
  readonly id: string;
  readonly userId: string;
  rulesAccepted: boolean;
  joinedAt: Timestamp;
  circleIds: string[];
  streamsUnreadCount: number;
  allStreamsUnreadCount: number;
  unreadCountByStream: Record<string, number>;
  streamsUnreadCountByProjectStream: Record<string, number>;
  unreadCountByProjectStream: Record<string, number>;
}
