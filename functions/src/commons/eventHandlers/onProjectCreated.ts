import { EVENT_TYPES } from "../../shared/enums";
import { IEvent } from "../../shared/interfaces";
import {
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../util";
import { createCommonFeedObject } from "../business/createCommonFeedObject";

export const onProjectCreated = async (
  event: Omit<IEvent, "type"> & { type: EVENT_TYPES.PROJECT_CREATED }
) => {
  await runManagerTransaction(async (manager) => {
    const dbConfig: DbOperationConfig = {
      manager,
      type: DbOperationType.TransactionManager,
    };
    if (!event.objectId) return;
    await createCommonFeedObject(
      { type: EVENT_TYPES.PROJECT_CREATED, objectId: event.objectId },
      dbConfig
    );
  });
};
