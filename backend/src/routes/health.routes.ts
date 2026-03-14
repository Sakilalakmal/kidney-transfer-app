import { Router } from "express";

import { checkDbConnection } from "../config/db";
import { env } from "../config/env";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    await checkDbConnection();

    return res.json({
      status: "ok",
      service: "backend",
      port: env.PORT,
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return res.status(503).json({
      status: "error",
      service: "backend",
      port: env.PORT,
      database: "unavailable",
      error: error instanceof Error ? error.message : "Unknown database error",
      timestamp: new Date().toISOString(),
    });
  }
});
