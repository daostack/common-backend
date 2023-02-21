import { Request, Response, NextFunction } from "express"
import { faker } from "@faker-js/faker"
import { createUser } from "../users/services/create"
import { addCommonMember } from "../commons/business"
import { commonsDb } from "../commons/db/common"
import { User } from "../shared/interfaces"
import { governanceDb } from "../governance/db"

export const addCommonUsers = async (req: Request, res: Response, _next: NextFunction) => {

    const { commonId } = req.body
    const common = await commonsDb.get(commonId, true)
    const governance = await governanceDb.get({ commonId }, true)

    const circleIds = Object.values(governance.circles).map(circle => circle.id)

    const members: User[] = []

    for (let i = 0; i < 10; i++) {
        const member = await createUser({
            photoURL: faker.image.avatar(),
            firstName: faker.name.firstName(),
            lastName: faker.name.lastName(),
            displayName: faker.internet.userName(),
            intro: faker.company.bs(),
            email: faker.internet.email(),
            uid: faker.datatype.uuid(),
            country: faker.address.countryCode()
        })

        members.push(member)
    }

    await Promise.all(members.map(async member => {
        await addCommonMember(common, member.uid, circleIds, true)
    }))

    res.status(200).send('added common users')
}