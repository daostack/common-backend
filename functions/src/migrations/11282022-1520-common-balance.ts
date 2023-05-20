// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

import { db } from "../settings";
import { COLLECTIONS } from "../shared/enums/COLLECTIONS";
import { CURRENCIES } from "../shared/enums/CURRENCIES";
import { PROPOSALS } from "../shared/enums/governance/PROPOSALS";
import { FundsAllocation } from "../shared/interfaces/governance/proposals/FundsAllocation";
import { DocInfo } from "../shared/interfaces/payments/DocInfo";
import { RecursivePartial } from "../shared/utils/RecursivePartial";


const migration = async () => {
    const commons = (await db.collection(COLLECTIONS.Commons).get()).docs

    const fundAllocations = (await db.collection(COLLECTIONS.Proposals).where(
        "type",
        "==",
        PROPOSALS.FUNDS_ALLOCATION
    ).get()).docs

    const batch = db.batch()

    commons.forEach(commonRef => {
        batch.set(commonRef.ref, {
            balance: { amount: commonRef.data().balance, currency: CURRENCIES.ILS },
            reservedBalance: { amount: commonRef.data().reservedBalance, currency: CURRENCIES.ILS },
            raised: { amount: commonRef.data().raised, currency: CURRENCIES.ILS },
        }, { merge: true })
    })

    fundAllocations.forEach(fundAllocationRef => {
        const payoutDocs: DocInfo[] = [];

        if (fundAllocationRef.data().data.legal.payoutDocs.length) {
            fundAllocationRef.data().data.legal.payoutDocs.forEach(doc => {
                payoutDocs.push({
                    ...doc,
                    ...(doc.amount && { amount: { amount: doc.amount, currency: CURRENCIES.ILS } })
                })
            })
        }

        batch.set<RecursivePartial<FundsAllocation>>(fundAllocationRef.ref, {
            data: {
                args: {
                    amount: { amount: fundAllocationRef.data().data.args.amount, currency: CURRENCIES.ILS }
                },
                legal: {
                    payoutDocs,
                    totalInvoicesAmount: fundAllocationRef.data().data.legal.totalInvoicesAmount ? { amount: fundAllocationRef.data().data.legal.totalInvoicesAmount, currency: CURRENCIES.ILS } : null
                }
            }
        }, { merge: true })
    })

    await batch.commit()
}

(async () => await migration())()
