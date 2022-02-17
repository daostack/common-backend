import { IEvent } from "../../shared/interfaces/IEvent";
import { COLLECTIONS } from "../../shared/enums/COLLECTIONS";
import { db } from "../../util";
import { getEvents } from "./getEvents";
import { getEvent } from "./getEvent";

export const EventsCollection = db
  .collection(COLLECTIONS.Events)
  .withConverter<IEvent>({
    fromFirestore(snapshot: FirebaseFirestore.QueryDocumentSnapshot): IEvent {
      return snapshot.data() as IEvent;
    },
    toFirestore(
      object: IEvent | Partial<IEvent>
    ): FirebaseFirestore.DocumentData {
      return object;
    },
  });

export const eventsDb = {
  getMany: getEvents,
  get: getEvent,
};
