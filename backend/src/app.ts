import cors from "cors";
import express from "express";

import { apiRouter } from "./routes";

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: true,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.json({
      message: "Kidney Donation Matching API",
    });
  });

  app.use("/api", apiRouter);

  return app;
};

