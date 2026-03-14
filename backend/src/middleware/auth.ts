import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import sql from "mssql";

import { env } from "../config/env";
import { getDbPool } from "../config/db";

type AuthUser = {
  id: number;
  fullName: string;
  email: string;
  role: "donor" | "recipient" | "admin";
  district: string;
  phone: string;
  nic: string;
};

export type AuthenticatedRequest = Request & {
  user?: AuthUser;
};

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const token = authorization.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);

    if (typeof payload !== "object" || !("sub" in payload) || !payload.sub) {
      return res.status(401).json({
        message: "Invalid token.",
      });
    }

    const pool = await getDbPool();
    const result = await pool
      .request()
      .input("id", sql.Int, Number(payload.sub))
      .query(`
        SELECT
          id,
          full_name,
          email,
          role,
          district,
          phone,
          nic
        FROM dbo.users
        WHERE id = @id
      `);

    const user = result.recordset[0];

    if (!user) {
      return res.status(401).json({
        message: "User not found.",
      });
    }

    req.user = {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      district: user.district,
      phone: user.phone,
      nic: user.nic,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token.",
      error: error instanceof Error ? error.message : "Unknown auth error",
    });
  }
};

