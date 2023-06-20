import { responseExecutor } from "../../util/responseExecutor";
import { updateUserValidationSchema } from "../../shared/schemas";
import { usersService } from "../services";
import { NextFunction, Request, Response } from "express";

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const validatedData = await updateUserValidationSchema.validate(req.body);

      return await usersService.update(validatedData);
    },
    {
      req,
      res,
      next,
      successMessage: "The user successfully updated!",
    }
  );
};
