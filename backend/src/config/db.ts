import fs from "node:fs/promises";
import path from "node:path";
import sql from "mssql";

import { env } from "./env";

const baseSqlConfig: sql.config = {
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  server: env.DB_SERVER,
  port: env.DB_PORT,
  options: {
    encrypt: env.DB_ENCRYPT,
    trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE,
  },
};

let poolPromise: Promise<sql.ConnectionPool> | null = null;
let initPromise: Promise<void> | null = null;

const schemaBootstrapPath = path.resolve(
  __dirname,
  "..",
  "..",
  "database",
  "bootstrap.sql",
);

const escapeSqlString = (value: string) => value.replace(/'/g, "''");

const escapeSqlIdentifier = (value: string) => `[${value.replace(/]/g, "]]")}]`;

const createSqlConfig = (database: string): sql.config => ({
  ...baseSqlConfig,
  database,
});

const ensureDatabaseExists = async () => {
  const masterPool = await new sql.ConnectionPool(createSqlConfig("master")).connect();

  try {
    await masterPool.request().batch(`
      IF DB_ID(N'${escapeSqlString(env.DB_NAME)}') IS NULL
      BEGIN
        CREATE DATABASE ${escapeSqlIdentifier(env.DB_NAME)};
      END
    `);
  } finally {
    await masterPool.close();
  }
};

const ensureSchemaExists = async () => {
  const bootstrapSql = await fs.readFile(schemaBootstrapPath, "utf8");
  const appPool = await new sql.ConnectionPool(createSqlConfig(env.DB_NAME)).connect();

  try {
    await appPool.request().batch(bootstrapSql);
  } finally {
    await appPool.close();
  }
};

export const ensureDatabaseReady = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      await ensureDatabaseExists();
      await ensureSchemaExists();
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }

  await initPromise;
};

export const getDbPool = async () => {
  await ensureDatabaseReady();

  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(createSqlConfig(env.DB_NAME))
      .connect()
      .catch((error) => {
        poolPromise = null;
        throw error;
      });
  }

  return poolPromise;
};

export const checkDbConnection = async () => {
  const pool = await getDbPool();

  await pool.request().query("SELECT 1 AS ok");
};
