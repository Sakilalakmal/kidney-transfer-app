# Database Notes

This project uses SQL Server.

## Files
- `schema.sql`: creates the initial MVP schema

## Recommended Local Setup
1. create a SQL Server database named `kidney_app`
2. update `backend/.env` using `backend/.env.example`
3. run `schema.sql` with your preferred SQL Server tool

Example with `sqlcmd`:

```powershell
sqlcmd -S localhost,1433 -U sa -P YourStrongPassword123! -d kidney_app -i backend/database/schema.sql
```

