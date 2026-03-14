import sql from "mssql";

import { env } from "./env";

const sqlConfig: sql.config = {
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  server: env.DB_SERVER,
  port: env.DB_PORT,
  database: env.DB_NAME,
  options: {
    encrypt: env.DB_ENCRYPT,
    trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
  },
};

let poolPromise: Promise<sql.ConnectionPool> | null = null;

export const getDbPool = async () => {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(sqlConfig).connect().catch((error) => {
      poolPromise = null;
      throw error;
    });
  }

  return poolPromise;
};
