import { faker } from "@faker-js/faker"
import { v4 } from "uuid"
import { COMMON_REGISTERED } from "../../shared/enums/COMMON_REGISTERED"
import { COMMON_STATE } from "../../shared/enums/COMMON_STATE"
import { CURRENCIES } from "../../shared/enums/CURRENCIES"
import { Common } from "../../shared/interfaces/commons/Common"
import { Timestamp } from 'firebase-admin/firestore';

interface Options {
    governanceId?: string
    commonId?: string
}

export const createCommonFactory = (
    { governanceId = '', commonId = '' }: Options
): Common => {
    const balance = Number(faker.finance.amount(5000, 100000, 0))

    return {
        name: faker.company.name(),
        byline: faker.company.bs(),
        image: faker.image.imageUrl(),
        description: faker.company.bs(),
        gallery: [],
        video: {
            value: faker.internet.url(),
            title: faker.company.bs()
        },
        tags: [],
        links: [],
        searchable: false,
        raised: { amount: balance, currency: CURRENCIES.ILS },
        balance: { amount: balance, currency: CURRENCIES.ILS },
        reservedBalance: { amount: 0, currency: CURRENCIES.ILS },
        proposalCount: 0,
        discussionCount: 0,
        messageCount: 0,
        memberCount: 0,
        register: COMMON_REGISTERED.NA,
        governanceId: governanceId || v4(),
        founderId: 'user',
        state: COMMON_STATE.ACTIVE,
        score: 0,
        id: commonId || v4(),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        directParent: null
    }
}