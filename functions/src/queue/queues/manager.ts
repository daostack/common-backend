import { ConnectionOptions } from "bullmq";
import { NotionApiQueue } from "./notionApi";
import { connection as defaultConnection } from "../config";
import { QueuePro } from "@taskforcesh/bullmq-pro";
import { QueuesEnum } from "../constants";
import { NotionPagesQueue } from "./notionPages";

export type QueuesManagerOptions = {
  connection?: ConnectionOptions;
};

export class QueuesManager {
  #connection: ConnectionOptions;
  #queues: Map<string, QueuePro>;

  constructor({ connection }: QueuesManagerOptions = {}) {
    this.#connection = connection || defaultConnection;
    this.#queues = new Map();
  }

  get notionApiQueue(): NotionApiQueue {
    const queueName = QueuesEnum.NOTION_API;
    let queue = this.#queues.get(queueName) as NotionApiQueue | undefined;
    if (!queue) {
      queue = new NotionApiQueue({
        connection: this.#connection,
      });
      this.#queues.set(queueName, queue);
    }
    return queue;
  }

  get notionPagesQueue(): NotionPagesQueue {
    const queueName = QueuesEnum.NOTION_PAGES;
    let queue = this.#queues.get(queueName) as NotionPagesQueue | undefined;
    if (!queue) {
      queue = new NotionPagesQueue({
        connection: this.#connection,
      });
      this.#queues.set(queueName, queue);
    }
    return queue;
  }

  close() {
    return Promise.all(
      [...this.#queues.entries()].map(async ([queueName, queue]) => {
        await queue.close();
        this.#queues.delete(queueName);
      })
    );
  }
}
