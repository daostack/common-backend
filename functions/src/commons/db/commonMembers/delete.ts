import { CommonMembersSubcollection } from "./CommonMembersSubcollection";
import { ArgumentError, CommonError } from "../../../util/errors";

interface DeleteCommonMemberQuery {
  commonId: string;
  userId: string;
}

export const deleteCommonMember = async ({
  userId,
  commonId,
}: DeleteCommonMemberQuery) => {
  if (!userId || !commonId)
    throw new ArgumentError("Delete common member", { userId, commonId });

  const [commonMember] = (
    await CommonMembersSubcollection(commonId)
      .where("userId", "==", userId)
      .get()
  ).docs;

  if (!commonMember)
    throw new CommonError("Cant delete non existant common member", {
      userId,
      commonId,
    });

  return commonMember.ref.delete();
};
