# Kidney Donation Matching App Sri Lanka

MVP foundation for a kidney donation pre-screening and matching system with:
- `mobile/`: Expo React Native app
- `backend/`: Express TypeScript API
- SQL Server as the database

## Current Status
- foundation structure created
- backend health endpoint added
- SQL Server configuration scaffolded
- mobile navigation shell added

## Run SQL Server With Docker
1. copy `.env.docker.example` to `.env.docker`
2. start the services with `docker compose --env-file .env.docker up -d`
3. create the database and run the schema from `backend/database/schema.sql`

If you run the backend in Docker, it connects to SQL Server using the `sqlserver` service name.
If you run the backend locally, it should still connect to `localhost` on the published SQL Server port.

## Next Build Steps
1. install dependencies
2. run the backend and mobile apps
3. add the SQL Server schema
4. build authentication
