import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { CommonError, UnauthorizedError } from "../../util";
import { object, string } from "yup";
import { userDb } from "../db";
import { isNil } from "lodash";
import { OAuth2Client } from "google-auth-library";
import { getSecret } from "../../settings";

export const getRefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedData = await object()
        .shape({
          userId: string().required(),
          authCode: string().required(),
        })
        .validate({
          authCode: req?.body?.authCode,
          userId: req.user?.uid,
        });

      const googleClientId = await getSecret("GOOGLE_SIGNIN_CLIENT_ID");
      const googleClientSecret = await getSecret("GOOGLE_SIGNIN_CLIENT_SECRET");

      try {
        const oAuth2Client = new OAuth2Client(
          googleClientId,
          googleClientSecret
        );
        const { tokens } = await oAuth2Client.getToken(validatedData.authCode);

        if (isNil(tokens.refresh_token)) {
          throw new CommonError("refresh_token not found");
        }

        await userDb.update(validatedData.userId, {
          refreshToken: tokens.refresh_token,
        });

        return { refreshToken: tokens.refresh_token };
      } catch (error) {
        logger.error(error);
        throw new UnauthorizedError();
      }
    },
    {
      req,
      res,
      next,
      successMessage: "Token updated",
    }
  );
};
