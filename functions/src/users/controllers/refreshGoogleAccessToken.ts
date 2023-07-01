import { string } from "yup";
import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import axios from "axios";
import { getSecret } from "../../settings";
import { API_KEYS } from "../../shared/enums";

export const refreshGoogleAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const refreshToken = await string().validate(req.body.refreshToken);
      const [clientId, clientSecret] = await Promise.all([
        getSecret(API_KEYS.GOOGLE_SIGNIN_CLIENT_ID),
        getSecret(API_KEYS.GOOGLE_SIGNIN_CLIENT_SECRET),
      ]);
      const refreshResponse = await axios.post(
        "https://www.googleapis.com/oauth2/v4/token",
        {
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
          grant_type: "refresh_token",
        }
      );
      return { status: 200, accessToken: refreshResponse.data.access_token };
    },
    {
      req,
      res,
      next,
      successMessage: "Ok",
    }
  );
};
