import { responseExecutor } from "../../../../util/responseExecutor";
import { CommonError } from "../../../../util/errors";
import { sellerDb } from "../../../../payments/db/sellers";
import { createEvent } from "../../../../util/db";
import { EVENT_TYPES, SELLER_STATUSES } from "../../../../shared/enums";
import { NextFunction, Request, Response } from "express";

enum NOTIFY_TYPE {
  SALE_COMPLETE = "sale-complete",
  SELLER_UPDATE = "seller-update",
}

export const paymeListener = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      const {
        notify_type,
        seller_id,
        status_error_code,
        status_error_details,
        status_code,
        seller_payme_id,
        seller_approved,
      } = req.body;

      if (notify_type !== NOTIFY_TYPE.SELLER_UPDATE) {
        logger.notice(
          `An event that is not ${NOTIFY_TYPE.SELLER_UPDATE} was recieved.`,
          { event: req.body }
        );
        return;
      }

      if (!seller_id)
        throw new CommonError("must provide seller_id", { event: req.body });

      const seller = await sellerDb.get({ sellerId: seller_id }, false);

      if (!seller)
        throw new CommonError(
          `payme updated a seller id ${seller_id} that was not found in our db`,
          {
            event: req.body,
          }
        );

      if (status_code != "0") {
        const sellerUpdate = {
          id: seller.id,
          status: SELLER_STATUSES.PENDING,
          lastError: `payme updated seller ${seller_id} with an error: ${status_error_code} ${status_error_details}`,
        };
        sellerDb.update(sellerUpdate, seller.userId);

        return;
      }

      const sellerUpdate = {
        id: seller.id,
        paymeSellerId: seller_payme_id,
        status:
          seller_approved == "1"
            ? SELLER_STATUSES.APPROVED
            : SELLER_STATUSES.PENDING,
        lastError: "",
      };
      sellerDb.update(sellerUpdate, seller.userId);

      logger.notice("Seller updated succesfully", {
        userId: seller.userId,
        reqBody: req.body,
        seller: sellerUpdate,
      });

      if (sellerUpdate.status === SELLER_STATUSES.APPROVED) {
        await createEvent({
          objectId: seller.id,
          type: EVENT_TYPES.PAYME_SELLER_VALIDATION_APPROVED,
        });
      }
    },
    {
      req,
      res,
      next,
      successMessage: "payme initiated update received.",
    }
  );
};
