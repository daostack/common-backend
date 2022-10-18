import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
import { getDSGTemplate } from '../util/templates/DSGTemplate'

const migration = async () => {

    const unstructuredRules = [{ title: 'title', definition: 'definition' }]

    const newGov = await validatedAnCreateGovernance('common.id', getDSGTemplate(), unstructuredRules)

    console.log(newGov)

}

migration()