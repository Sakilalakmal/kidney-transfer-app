import { Router } from "express";

import { authRouter } from "./auth.routes";
import { healthRouter } from "./health.routes";
import { matchRouter } from "./match.routes";
import { profileRouter } from "./profile.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/health", healthRouter);
apiRouter.use("/matches", matchRouter);
apiRouter.use("/profiles", profileRouter);
