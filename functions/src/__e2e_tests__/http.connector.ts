import { alice } from "./utils/mocked.users";
import request from "supertest";
import { commons, users } from "..";

export interface LoggedUser {
  uid: string;
  email: string;
}

export class HttpConnector {
  logged: LoggedUser;

  constructor(_logged: LoggedUser) {
    this.logged = _logged;
  }

  setLoggedUser(_logged: LoggedUser) {
    this.logged = _logged;
  }

  private async call(
    method: string,
    path: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    body?: any,
    _logged?: LoggedUser
  ) {
    const parts = path.split("/");
    const base = parts[1];
    const subpath = parts.slice(2, parts.length).join("/");

    const app = (() => {
      if (base == "commons") {
        return commons;
      }

      if (base == "users") {
        return users;
      }

      throw new Error(`path ${path} not expected`);
    })();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await (request(app) as any)
      [method](`/${subpath}`)
      .send(body)
      .set("Content-Type", "application/json")
      .set("Accept", "application/json")
      .set("authorization", JSON.stringify(_logged || this.logged));

    return res.body;
  }

  async post<R>(path: string, body: any, _logged?: LoggedUser): Promise<R> {
    return this.call("post", path, body, _logged) as R;
  }
  async patch<R>(path: string, body: any, _logged?: LoggedUser): Promise<R> {
    return this.call("patch", path, body, _logged) as R;
  }
}

export const http = new HttpConnector(alice);
