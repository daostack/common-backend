import { responseExecutor } from "../../util/responseExecutor";
import { validate } from "../../util/validate";
import { createUserValidationSchema } from "../../shared/schemas/createUserValidationSchema";
import { usersService } from "../services";
import { auth } from "firebase-admin";
import { UnauthorizedError } from "../../util/errors";

export const createUser = async (req, res, next) => {
  await responseExecutor(
    async () => {
      const { uid: userId, email } = await auth().verifyIdToken(
        req.headers.authorization
      );

      if (!userId) throw new UnauthorizedError(req, { userId });

      await validate(req.body, createUserValidationSchema);

      return await usersService.create({ ...req.body, email, uid: userId });
    },
    {
      req,
      res,
      next,
      successMessage: "The user successfully saved!",
    }
  );
};
