# Database Notes

This project uses SQL Server.

## Files
- `bootstrap.sql`: idempotent schema bootstrap used by the backend on startup
- `schema.sql`: creates the initial MVP schema

## Recommended Local Setup
1. update `backend/.env` using `backend/.env.example`
2. start SQL Server
3. start the backend

The backend now creates the `kidney_app` database automatically if it is missing and applies `bootstrap.sql` for first-time table setup.

Use `schema.sql` only when you intentionally want to recreate the full MVP schema manually.

Example with `sqlcmd`:

```powershell
sqlcmd -S localhost,1433 -U sa -P YourStrongPassword123! -d kidney_app -i backend/database/schema.sql
```
