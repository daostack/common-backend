import { ConnectionOptions } from "bullmq";
import { NotionApiQueue } from "./notionApi";
import { connection as defaultConnection } from "../config";
import { QueuePro } from "@taskforcesh/bullmq-pro";
import { QueuesEnum } from "../constants";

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

  close() {
    return Promise.all(
      [...this.#queues.entries()].map(async ([queueName, queue]) => {
        await queue.close();
        this.#queues.delete(queueName);
      })
    );
  }
}
