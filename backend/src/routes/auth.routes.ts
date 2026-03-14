import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sql from "mssql";
import { z } from "zod";

import { getDbPool } from "../config/db";
import { env } from "../config/env";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";

const registerSchema = z.object({
  fullName: z.string().min(3).max(150),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().min(7).max(30),
  nic: z.string().min(5).max(20),
  role: z.enum(["donor", "recipient"]),
  district: z.string().min(2).max(100),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

type UserRecord = {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  phone: string;
  nic: string;
  role: "donor" | "recipient" | "admin";
  district: string;
};

const createToken = (user: UserRecord) =>
  jwt.sign(
    {
      role: user.role,
      email: user.email,
    },
    env.JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: "7d",
    },
  );

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid registration data.",
      errors: parsed.error.flatten(),
    });
  }

  const body = parsed.data;

  try {
    const pool = await getDbPool();
    const existingUser = await pool
      .request()
      .input("email", sql.NVarChar(255), body.email)
      .input("nic", sql.NVarChar(20), body.nic)
      .query(`
        SELECT TOP 1 id
        FROM dbo.users
        WHERE email = @email OR nic = @nic
      `);

    if (existingUser.recordset[0]) {
      return res.status(409).json({
        message: "A user with this email or NIC already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(body.password, 10);

    const insertedUser = await pool
      .request()
      .input("fullName", sql.NVarChar(150), body.fullName)
      .input("email", sql.NVarChar(255), body.email)
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .input("phone", sql.NVarChar(30), body.phone)
      .input("nic", sql.NVarChar(20), body.nic)
      .input("role", sql.NVarChar(20), body.role)
      .input("district", sql.NVarChar(100), body.district)
      .query(`
        INSERT INTO dbo.users (
          full_name,
          email,
          password_hash,
          phone,
          nic,
          role,
          district
        )
        OUTPUT
          INSERTED.id,
          INSERTED.full_name,
          INSERTED.email,
          INSERTED.password_hash,
          INSERTED.phone,
          INSERTED.nic,
          INSERTED.role,
          INSERTED.district
        VALUES (
          @fullName,
          @email,
          @passwordHash,
          @phone,
          @nic,
          @role,
          @district
        )
      `);

    const user = insertedUser.recordset[0] as UserRecord;

    return res.status(201).json({
      message: "Registration successful.",
      token: createToken(user),
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        nic: user.nic,
        role: user.role,
        district: user.district,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Registration failed.",
      error: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});

authRouter.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid login data.",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const pool = await getDbPool();
    const result = await pool
      .request()
      .input("email", sql.NVarChar(255), parsed.data.email)
      .query(`
        SELECT TOP 1
          id,
          full_name,
          email,
          password_hash,
          phone,
          nic,
          role,
          district
        FROM dbo.users
        WHERE email = @email
      `);

    const user = result.recordset[0] as UserRecord | undefined;

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      user.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    return res.json({
      message: "Login successful.",
      token: createToken(user),
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        nic: user.nic,
        role: user.role,
        district: user.district,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Login failed.",
      error: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});

authRouter.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  return res.json({
    user: req.user,
  });
});

