import { Router } from "express";

import { env } from "../config/env";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "backend",
    port: env.PORT,
    database: "sql-server",
    timestamp: new Date().toISOString(),
  });
});

