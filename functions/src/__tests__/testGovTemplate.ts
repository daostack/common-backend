import { validatedAnCreateGovernance } from "../governance/business/validatedAnCreateGovernance";
import { DSGTemplate } from '../util/templates/DSGTemplate'

const migration = async () => {

    const unstructuredRules = [{ title: 'title', definition: 'definition' }]

    const newGov = await validatedAnCreateGovernance('common.id', DSGTemplate, unstructuredRules)

    console.log(newGov)

}

migration()