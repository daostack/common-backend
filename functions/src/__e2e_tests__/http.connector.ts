import { alice } from "./utils/mocked.users";

const fetch = require("node-fetch");

const LOCAL_SERVER = "http://localhost:5003/common-dev-dea4e/us-central1";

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
    body?: any,
    _logged?: LoggedUser
  ) {
    const res = await fetch(`${LOCAL_SERVER}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        authorization: JSON.stringify(_logged || this.logged),
      },
      body: JSON.stringify(body),
    });

    try {
      const json = await res.json();
      if (json.error) {
        console.error(json);
        throw new Error(json.error);
      }
      return json;
    } catch (e) {
      console.error(res);
      throw new Error("Error reading response json");
    }
  }

  async post<R>(path: string, body: any, _logged?: LoggedUser): Promise<R> {
    return this.call("post", path, body, _logged) as R;
  }
  async patch<R>(path: string, body: any, _logged?: LoggedUser): Promise<R> {
    return this.call("patch", path, body, _logged) as R;
  }
}

export const http = new HttpConnector(alice);
