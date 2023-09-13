import { discussionDb } from "../../db";

interface UpdateVisibilityService {
  discussionId: string;
  commonId: string;
  circleVisibility: string[];
}

export const updateVisibilityService = async ({
  discussionId,
  commonId,
  circleVisibility,
}: UpdateVisibilityService) =>
  await discussionDb.updateDiscussion(discussionId, {
    circleVisibilityByCommon: { [commonId]: circleVisibility },
  });
