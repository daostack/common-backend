import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
import { getGovernanceMVPTemplate } from "../util/templates/governanceMVPTemplate";

const migration = async () => {

    const unstructuredRules = [{ title: 'title', definition: 'definition' }]

    const newGov = await validatedAnCreateGovernance('common.id', getGovernanceMVPTemplate(), unstructuredRules)

    console.log(newGov)

}

migration()