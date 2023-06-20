import axios from "axios";
import { ENVIRONMENTS } from "../shared/enums";

axios.interceptors.request.use(
  function (config) {
    if (process.env.NODE_ENV !== ENVIRONMENTS.LOCAL) logger.notice(config);
    return config;
  },
  function (error) {
    logger.error(error);
    return Promise.reject(error);
  }
);

// Add a response interceptor
axios.interceptors.response.use(
  function (response) {
    if (process.env.NODE_ENV !== ENVIRONMENTS.LOCAL) logger.notice(response);
    return response;
  },
  function (error) {
    logger.error(error);
    return Promise.reject(error);
  }
);

export { axios };
