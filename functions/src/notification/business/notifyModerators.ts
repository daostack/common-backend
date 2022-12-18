import { getUserFullName } from "../../reports/utils/getUserFullName";
import { User } from "../../shared/interfaces";
import { Common } from "../../shared/interfaces/commons/Common";

export const notifyModerators = (reporter: User, commonData: Common, path: string, type: string): Record<string, string> => ({
    title: `A ${type} was reported`,
    body: `The member ${getUserFullName(reporter)} reported a ${type} in "${commonData.name}"`,
    image: commonData.image || '',
    path
})
