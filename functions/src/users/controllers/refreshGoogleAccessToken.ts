import { string } from "yup";
import { responseExecutor } from "../../util/responseExecutor";
import { NextFunction, Request, Response } from "express";
import { config } from "firebase-functions";
import axios from "axios";

export const refreshGoogleAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const refreshToken = await string().validate(req.body.refreshToken);
      const refreshResponse = await axios.post(
        "https://www.googleapis.com/oauth2/v4/token",
        {
          client_id: config().google.clientid,
          client_secret: config().google.clientsecret,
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
