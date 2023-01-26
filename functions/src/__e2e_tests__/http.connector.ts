const fetch = require('node-fetch');

const LOCAL_SERVER = 'http://localhost:5003/common-dev-dea4e/us-central1'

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

  private async call(method: string, path: string, body?: any) {
    const res = await fetch(`${LOCAL_SERVER}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        "authorization": JSON.stringify(this.logged)
      },
      body: JSON.stringify(body)
    })

    const json = await res.json();
    if (json.error) {
      console.error(json);
      throw new Error(json.error);
    }
    return json;
  }

  async post<R>(body: any, path: string,): Promise<R> {
    return this.call('post', path, body) as R;
  }
}