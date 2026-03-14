import type { NextFunction, Response } from "express";

import type { AuthenticatedRequest } from "./auth";

export const requireRole =
  (...roles: Array<"donor" | "recipient" | "admin">) =>
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have access to this resource.",
      });
    }

    return next();
  };

