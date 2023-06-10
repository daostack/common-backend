import { getFirestore } from "firebase-admin/firestore";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import {
  Common,
  CommonFeedObject,
  Discussion,
  DiscussionMessage,
  Governance,
} from "../../shared/interfaces";

export async function getCommon(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Commons)
    .doc(id)
    .get()
    .then((doc) => doc.data() as Common);
}

export async function getDiscussion(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Discussion)
    .doc(id)
    .get()
    .then((doc) => doc.data() as Discussion);
}

export async function getDiscussionMessage(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.DiscussionMessage)
    .doc(id)
    .get()
    .then((doc) => doc.data() as DiscussionMessage);
}

export async function getCommonFeedItem(commonId: string, itemId: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeed)
    .doc(itemId)
    .get()
    .then((doc) => doc.data() as CommonFeedObject);
}

export async function getCommonGovernance(commonId: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Governance)
    .where("commonId", "==", commonId)
    .get()
    .then((snap) => snap.docs[0].data() as Governance);
}
