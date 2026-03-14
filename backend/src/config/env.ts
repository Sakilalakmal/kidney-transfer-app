import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().default("http://localhost:19006"),
  JWT_SECRET: z.string().min(8).default("change-me-in-local-env"),
  DB_SERVER: z.string().default("localhost"),
  DB_PORT: z.coerce.number().default(1433),
  DB_NAME: z.string().default("kidney_app"),
  DB_USER: z.string().default("sa"),
  DB_PASSWORD: z.string().default("YourStrongPassword123"),
  DB_ENCRYPT: z
    .string()
    .optional()
    .transform((value) => value === "true"),
  DB_TRUST_SERVER_CERTIFICATE: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
});

export const env = envSchema.parse(process.env);
