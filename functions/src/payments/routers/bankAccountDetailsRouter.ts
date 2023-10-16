import { authenticate, commonRouter } from "../../util";
import { addBankAccountDetails } from "../controllers/bankAccountDetails/addBankAccountDetails";
import { getBankAccountDetails } from "../controllers/bankAccountDetails/getBankAccountDetails";
import { deleteBankAccountDetails } from "../controllers/bankAccountDetails/deleteBankAccountDetails";
import { updateBankAccountDetails } from "../controllers/bankAccountDetails/updateBankAccountDetails";

export const bankAccountDetailsRouter = commonRouter();

bankAccountDetailsRouter.use(authenticate);

bankAccountDetailsRouter.post("/add", addBankAccountDetails);

bankAccountDetailsRouter.get("/get", getBankAccountDetails);

bankAccountDetailsRouter.delete("/delete", deleteBankAccountDetails);

bankAccountDetailsRouter.patch("/update", updateBankAccountDetails);
