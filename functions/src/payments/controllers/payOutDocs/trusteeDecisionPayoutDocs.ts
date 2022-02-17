import { responseExecutor } from "../../../util/responseExecutor";
import { ArgumentError, CommonError } from "../../../util/errors";
import { payOutDocsService } from "../../services/payOutDocs";
import { userDb } from "../../../users/database";
import { USER_ROLES } from "../../../shared/enums/USER_ROLES";

export const trusteeDecisionPayoutDocs = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const { approved, proposalId } = req.body;

      const {
        user: { uid: userId },
      } = req;

      const { roles } = await userDb.get(userId);

      if (roles?.length) {
        const isTrustee = roles.some((role) => role === USER_ROLES.TRUSTEE);

        if (!isTrustee)
          throw new CommonError(
            "User without `trustee` role tried to make trustee desicion",
            req
          );
      } else {
        throw new CommonError(
          "User without `trustee` role tried to make trustee desicion",
          req
        );
      }

      if (approved === null || !proposalId) {
        logger.error("Missing parameter at trustee desicion ", req.body);
        throw new ArgumentError("approved or proposalId", req.body);
      }

      return await payOutDocsService.trusteeDecisionPayoutDocs(req.body);
    },
    {
      req,
      res,
      next,
      successMessage: "Trustee decision registered!",
    }
  );
};
