/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// https://github.com/daostack/common-backend/issues/1443

import { FieldValue } from "firebase-admin/firestore";
import { GovernanceCollection } from "../governance/db/GovernanceCollection";
import { PaymentsCollection } from "../payments/db/payments/PaymentsCollection";
import { proposalsDb } from "../proposals/db/proposals";
import { db } from "../settings";
import { CURRENCIES } from "../shared/enums";
import { SubscriptionsCollection } from "../subscriptions/db/SubscriptionsCollection";

/**
 * Add member admittance new min fee limitations default
 */
const governanceMigration = async () => {
  console.log("running governance migration...");
  try {
    await db.runTransaction(async (transaction) => {
      (await transaction.get(GovernanceCollection)).docs.map((gov) => {
        if (!gov.data().proposals?.MEMBER_ADMITTANCE) return;

        return transaction.set(
          gov.ref,
          {
            proposals: {
              MEMBER_ADMITTANCE: {
                limitations: {
                  minFeeMonthly: null,
                  minFeeOneTime: null,
                  paymentMustGoThrough: false,
                },
              },
            },
          },
          { merge: true }
        );
      });
    });
    console.log("Finished succesfully governance migration!");
  } catch (e) {
    console.error("governance migration failed", e);
  }
};

/**
 * Rename amount to price in payments
 * Add a common Id to the payment if attached to proposal
 */
const paymentsMigration = async () => {
  console.log("running payments migration...");
  try {
    await db.runTransaction(async (transaction) => {
      await Promise.all(
        (
          await transaction.get(PaymentsCollection)
        ).docs.map(async (payment) => {
          const proposalId = payment.data()?.proposalId;
          let commonId;

          if (proposalId) {
            commonId = (await proposalsDb.get(proposalId, true)).data.args
              .commonId;
          }

          return transaction.set(
            payment.ref,
            {
              ...(commonId && { commonId }),
              amount: FieldValue.delete(),
              price: { ...payment.data().amount },
            },
            { merge: true }
          );
        })
      );
    });
    console.log("Finished succesfully payments migration!");
  } catch (e) {
    console.error("payments migration failed", e);
  }
};

const subscriptionsMigration = async () => {
  console.log("running payments migration...");
  try {
    await db.runTransaction(async (transaction) => {
      await Promise.all(
        (
          await transaction.get(SubscriptionsCollection)
        ).docs.map(async (subscription) => {
          const proposalId = subscription.data()?.proposalId;

          let commonId = subscription.data()?.metadata?.common?.id;

          if (proposalId && !commonId) {
            commonId = (await proposalsDb.get(proposalId, true)).data.args
              .commonId;
          }

          return transaction.set(
            subscription.ref,
            {
              ...(commonId && { commonId }),
              metadata: FieldValue.delete(),
              amount: FieldValue.delete(),
              price: {
                amount: subscription.data().amount,
                currency: CURRENCIES.ILS,
              },
            },
            { merge: true }
          );
        })
      );
    });
    console.log("Finished succesfully payments migration!");
  } catch (e) {
    console.error("payments migration failed", e);
  }
};

(async () => {
  await governanceMigration();
  await paymentsMigration();
  await subscriptionsMigration();
})();
