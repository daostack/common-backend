import { getFirestore } from "firebase-admin/firestore";
import { COLLECTIONS, SUBCOLLECTIONS } from "../../shared/enums";
import {
  Common,
  CommonFeedObject,
  CommonFeedObjectUserUnique,
  CommonMember,
  Discussion,
  DiscussionMessage,
  FeedObjectTypes,
  Governance,
} from "../../shared/interfaces";

export async function getCommon(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Commons)
    .doc(id)
    .get()
    .then((doc) => doc.data() as Common | undefined);
}

export async function getDiscussion(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Discussion)
    .doc(id)
    .get()
    .then((doc) => doc.data() as Discussion | undefined);
}

export async function getDiscussionMessage(id: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.DiscussionMessage)
    .doc(id)
    .get()
    .then((doc) => doc.data() as DiscussionMessage | undefined);
}

export async function getCommonFeedItem(commonId: string, itemId: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeed)
    .doc(itemId)
    .get()
    .then((doc) => doc.data() as CommonFeedObject | undefined);
}

export async function getCommonMemberByUser(commonId: string, userId: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.Members)
    .where("userId", "==", userId)
    .get()
    .then((docs) => docs.docs[0].data() as CommonMember | undefined);
}

export async function getCommonFeedItemForObjectId(commonId: string, objectId: string, type?: FeedObjectTypes) {
  const db = getFirestore();
  let query = db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeed)
    .where("data.id", "==", objectId);

  if (type) {
    query = query.where("data.type", "==", type);
  }

  return query.get().then((snap) => snap.docs[0].data() as CommonFeedObject | undefined);
}

export async function getCommonGovernance(commonId: string) {
  const db = getFirestore();
  return db
    .collection(COLLECTIONS.Governance)
    .where("commonId", "==", commonId)
    .get()
    .then((snap) => snap.docs[0].data() as Governance | undefined);
}

export async function getCommonFeedObjectUserUnique(params: { commonId: string; feedItemId: string; userId: string }) {
  const db = getFirestore();
  const { commonId, feedItemId, userId } = params;
  const snap = await db
    .collection(COLLECTIONS.Commons)
    .doc(commonId)
    .collection(SUBCOLLECTIONS.CommonFeedObjectUserUnique)
    .where("feedObjectId", "==", feedItemId)
    .where("userId", "==", userId)
    .get();
  return snap.docs[0]?.data() as CommonFeedObjectUserUnique | undefined;
}
