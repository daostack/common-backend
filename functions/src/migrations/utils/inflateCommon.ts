import { Timestamp } from 'firebase-admin/firestore';
import { v4 } from "uuid";
import { db } from "../../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { CONTRIBUTION_SOURCE_TYPE } from "../../shared/enums/CONTRIBUTION_SOURCE_TYPE";
import { CURRENCIES } from "../../shared/enums/CURRENCIES";
import { Common } from "../../shared/interfaces/commons/Common";
import { CommonMember } from "../../shared/interfaces/commons/CommonMember";
import { Payment } from "../../shared/interfaces/payments/Payment";

const getRandomInt = (min: number, max: number) => {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const generateNewPayment = (payment: Payment, userId: string, paymentId: string): Payment => {
    delete payment.proposalId;
    return {
        ...payment,
        userId,
        id: paymentId,
        price: {
            currency: CURRENCIES.ILS,
            amount: getRandomInt(500, 20000) * 10
        },
        type: 'one-time',
        contributionSourceType: CONTRIBUTION_SOURCE_TYPE.COMMON_IMMEDIATE,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
    }
}

const commonId = 'f3006e7f-31e8-411b-9cee-2fe4eae9d03e'

const inflate = async (commonId: string) => {
    const batch = db.batch()

    const commonRef = (await db.collection(COLLECTIONS.Commons).doc(commonId).get())
    const commonData = commonRef.data() as Common
    const payment = (await db.collection(COLLECTIONS.Payments).where('commonId', '==', commonId).get()).docs[0].data() as Payment
    const commonMembers = (await db.collection(COLLECTIONS.Commons).doc(commonId).collection(SUBCOLLECTIONS.Members).get()).docs

    const addedFunds: number[] = []

    commonMembers.forEach(ref => {
        const commonMember = ref.data() as CommonMember
        const paymentId = v4()
        const newPaymentRef = db.collection(COLLECTIONS.Payments).doc(paymentId)
        const newPaymentData = generateNewPayment(payment, commonMember.userId, paymentId)
        batch.set(newPaymentRef, newPaymentData)
        addedFunds.push(newPaymentData.price.amount)
    })

    const calculateExtraFunds = addedFunds.reduce((prev, next) => { return prev + next }, 0)

    batch.set<Partial<Common>>(commonRef.ref, {
        balance: { amount: commonData.balance.amount + calculateExtraFunds, currency: CURRENCIES.ILS },
        raised: { amount: commonData.raised.amount + calculateExtraFunds, currency: CURRENCIES.ILS }
    }, { merge: true })

    await batch.commit()
}

(async () => {
    await inflate(commonId)
})()