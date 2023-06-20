import { CommonMembersSubcollectionDb } from "../db/commonMembers";

export const acceptRules = async (userId: string, commonId: string) => {
  await CommonMembersSubcollectionDb.update({
    userId,
    commonId,
    update: { rulesAccepted: true },
  });
};
