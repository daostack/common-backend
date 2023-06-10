import axios from "axios";
import WebSocket from "ws";

export async function enableBackgroundTriggers() {
  await axios.put("http://localhost:4400/functions/enableBackgroundTriggers");
}

export async function disableBackgroundTriggers() {
  await axios.put("http://localhost:4400/functions/disableBackgroundTriggers");
}

export function flushTriggers(): Promise<void> {
  const timeoutMs =
    process.env.TRIGGERS_TIMEOUT_MS !== undefined
      ? parseInt(process.env.TRIGGERS_TIMEOUT_MS)
      : 4000;
  let timeout: NodeJS.Timeout | null = null;
  let resolveFn: () => void;

  const webSocket = new WebSocket("ws://127.0.0.1:4500/");

  const messageHandler = () => {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      webSocket.off("message", messageHandler);
      resolveFn();
    }, timeoutMs);
  };

  webSocket.on("open", () => {
    timeout = setTimeout(() => {
      webSocket.close();
    }, timeoutMs);
  });

  webSocket.on("close", () => {
    if (timeout) {
      clearTimeout(timeout);
    }
    resolveFn();
  });

  webSocket.on("message", messageHandler);

  return new Promise((resolve) => {
    resolveFn = resolve;
  });
}
