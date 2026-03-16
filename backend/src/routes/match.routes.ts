import { Router } from "express";

import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { listMatchesForUser, generateMatchesForUser } from "../services/matching.service";

export const matchRouter = Router();

matchRouter.post("/generate", requireAuth, async (req: AuthenticatedRequest, res) => {
  if (req.user?.role === "admin") {
    return res.status(403).json({
      message: "Admin match generation is not available yet.",
    });
  }

  try {
    await generateMatchesForUser(req.user!.id, req.user!.role);
    const matches = await listMatchesForUser(req.user!.id, req.user!.role);

    return res.json({
      message: "Matches generated successfully.",
      total: matches.length,
      matches,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to generate matches.",
      error: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});

matchRouter.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  if (req.user?.role === "admin") {
    return res.status(403).json({
      message: "Admin match listing is not available yet.",
    });
  }

  try {
    const matches = await listMatchesForUser(req.user!.id, req.user!.role);

    return res.json({
      total: matches.length,
      matches,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch matches.",
      error: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});
