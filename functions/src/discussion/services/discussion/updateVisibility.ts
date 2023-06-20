import { discussionDb } from "../../db";

interface UpdateVisibilityService {
  discussionId: string;
  circleVisibility: string[];
}

export const updateVisibilityService = async ({
  discussionId,
  circleVisibility,
}: UpdateVisibilityService) =>
  await discussionDb.updateDiscussion(discussionId, { circleVisibility });
