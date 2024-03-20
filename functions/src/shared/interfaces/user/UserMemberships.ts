import { ACTIONS } from "../../enums";

export interface UserMemberships {
  id: string;
  commons: Record<string, { memberId: string; circleIds: string[], allowedActions: ACTIONS[] }>;
}
