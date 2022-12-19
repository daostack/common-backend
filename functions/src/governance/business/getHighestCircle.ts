import { Circle } from "../../shared/interfaces/governance/Circles";
import { Governance } from "../../shared/interfaces/governance/Governance";

// According to hierarchy
export const getHighestCircle = (circles: Governance['circles']): Circle => {
    let highest: Circle | null = null

    Object.values(circles)
        .filter(circle => circle.hierarchy !== null &&
            circle.hierarchy.exclusions.length === 0).forEach(circle => {
                if (!highest) highest = circle
                else if ((highest.hierarchy && circle.hierarchy) &&
                    highest.hierarchy?.tier < circle.hierarchy?.tier) highest = circle
            })

    if (!highest) throw { error: "Couldnt get highest hierarchical circle as there were no circles valid for checking", circles }

    return highest
}