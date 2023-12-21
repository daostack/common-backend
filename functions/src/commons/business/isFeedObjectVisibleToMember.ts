import { CommonFeedObject, CommonMember } from "../../shared/interfaces";

export function isFeedObjectVisibleToMember(
  feedObject: CommonFeedObject,
  member: CommonMember
) {
  const memberCircleIds = member.circleIds ?? [];
  const feedObjectCircleIds = feedObject.circleVisibility ?? [];

  return (
    feedObjectCircleIds.length === 0 &&
    feedObjectCircleIds.some((circleId) => memberCircleIds.includes(circleId))
  );
}
