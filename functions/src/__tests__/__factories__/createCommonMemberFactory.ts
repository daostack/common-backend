import { v4 } from "uuid";
import { User, CommonMember } from "../../shared/interfaces";
import { Timestamp } from "firebase-admin/firestore";

interface Options {
  user?: User;
  circleIds: string[];
}

export const createCommonMemberFactory = ({
  user,
  circleIds,
}: Options): CommonMember => ({
  id: v4(),
  userId: user?.uid || v4(),
  circleIds,
  joinedAt: Timestamp.now(),
  rulesAccepted: true,
  isFollowing: false,
  followMethod: "hierarchy",
  streamsUnreadCount: 0,
  streamsUnseenCount: 0,
  allStreamsUnreadCount: 0,
  unreadCountByStream: {},
  streamsUnreadCountByProjectStream: {},
  unreadCountByProjectStream: {},
});
