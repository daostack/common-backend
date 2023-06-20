import { CommonMembersSubcollection } from "../db/commonMembers/CommonMembersSubcollection";

export const getCommonMembersByCircles = async (
  circles: string[],
  commonId: string
) => {
  if (!Array.isArray(circles)) throw { error: `Not a circles array`, circles };
  if (!commonId) throw { error: `Invalid commonId`, commonId };
  if (circles.length === 0) return [];

  return (
    await CommonMembersSubcollection(commonId)
      .where("circleIds", "array-contains-any", [...new Set(circles)])
      .get()
  ).docs.map((doc) => doc.data());
};
