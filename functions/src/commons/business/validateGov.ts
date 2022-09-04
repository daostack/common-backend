import { Common } from "../../shared/interfaces/commons/Common";
import { CommonError } from "../../util/errors";


function validateGov(common: Common, throws: true): Common & { governanceId: string }
function validateGov(common: Common, throws: boolean): Common {
    if (common.governanceId) return common as Common & { governanceId: string }
    else if (throws) throw new CommonError("Governance not defined for common", { common })
    else return common
}

export { validateGov }