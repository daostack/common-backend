import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { CommonError, UnauthorizedError } from "../../util";
import { object, string } from "yup";
import { userDb } from "../db";
import { isNil } from "lodash";
import { getSecret } from "../../settings";
import axios from "axios";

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
        const response = await axios.post(
          "https://oauth2.googleapis.com/token",
          {
            code: validatedData.authCode,
            client_id: googleClientId,
            client_secret: googleClientSecret,
            grant_type: "authorization_code",
          },
          {
            headers: {
              "content-type": "application/x-www-form-urlencoded",
            },
          }
        );

        const result = response.data;

        if (isNil(result.refresh_token)) {
          throw new CommonError("refresh_token not found", {
            result,
          });
        }

        await userDb.update(validatedData.userId, {
          refreshToken: result.refresh_token,
        });

        return { refreshToken: result.refresh_token };
      } catch (error: any) {
        logger.error("Error getting refresh token", {
          response: error?.response?.data,
          error,
          errorMessage: error?.message,
        });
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
