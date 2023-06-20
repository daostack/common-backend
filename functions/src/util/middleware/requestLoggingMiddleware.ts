import { RequestHandler } from "express";

export const requestLoggingMiddleware: RequestHandler = (req, res, next) => {
  logger.info(`Request received on ${req.originalUrl}`, {
    requestId: req.requestId,
    path: req.originalUrl,

    data: {
      body: req.body,
      query: req.query,
      params: req.params,
    },
  });

  res.on("finish", () => {
    logger.info(`Request served on ${req.originalUrl}`, {
      statusCode: res.statusCode,
      requestId: req.requestId,
    });
  });

  next();
};
