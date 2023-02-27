import { MODERATION_TYPES } from "src/shared/enums/MODERATION_TYPES";
import { HideContentPayload } from "src/shared/types/HideContentPayload";
import { HttpConnector } from "../http.connector";

export const hideItem = async (
  itemId: string,
  type: MODERATION_TYPES,
  http: HttpConnector
): Promise<void> => {
  const body: HideContentPayload = {
    itemId,
    type
  };

  /* eslint-disable */
  await http.post("/moderation/hide", body);
  /* eslint-enable */
};

export const showItem = async (
  itemId: string,
  type: MODERATION_TYPES,
  http: HttpConnector
): Promise<void> => {
  const body: HideContentPayload = {
    itemId,
    type
  };

  /* eslint-disable */
  await http.post("/moderation/show", body);
  /* eslint-enable */
};
