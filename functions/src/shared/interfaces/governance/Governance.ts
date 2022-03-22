import { Consequences } from "./Consequences"
import { Roles } from "./Roles"

import { Proposals } from "./proposals"
import { Actions } from "./actions"


export interface governance {
    actions: Partial<Actions>,
    proposals: Partial<Proposals>,
    roles: Roles,
    tokens: number,
    unstructuredRules: {
        [key: string]: string
    }
    consequences: Partial<Consequences>
}
