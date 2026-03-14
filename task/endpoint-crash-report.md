# Endpoint Status Report

## Date
2026-03-14

## Scope
Verified against the running local stack:
- backend: `http://127.0.0.1:4000`
- SQL Server container: host port `1435`

## Current Status
The SQL Server blocker described in the earlier report is fixed.

Registration, login, authenticated user lookup, donor profile creation/update, and match generation are now working against the live SQL Server container.

The backend now:
- creates the `kidney_app` database automatically if it does not exist
- applies the initial schema automatically on startup
- reports database connectivity in `/api/health`

## Verified Endpoints

| Endpoint | Method | Status | Result |
|---|---|---:|---|
| `/api/health` | `GET` | `200` | Working, DB connected |
| `/api/auth/me` | `GET` | `401` | Expected without token |
| `/api/auth/register` | `POST` | `201` | Working |
| `/api/auth/login` | `POST` | `200` | Working |
| `/api/auth/me` with real token | `GET` | `200` | Working |
| `/api/profiles/donor/me` | `GET` | `401` | Expected without token |
| `/api/profiles/donor/me` with donor token before create | `GET` | `404` | Expected before profile exists |
| `/api/profiles/donor/me` with donor token | `POST` | `201` | Working |
| `/api/profiles/donor/me` with donor token | `PUT` | `200` | Working |
| `/api/profiles/recipient/me` with donor token | `GET` | `403` | Expected role restriction |
| `/api/profiles/recipient/me` with donor token | `POST` | `403` | Expected role restriction |
| `/api/matches/generate` | `POST` | `401` | Expected without token |
| `/api/matches/generate` with donor token | `POST` | `200` | Working |
| `/api/matches/me` with donor token | `GET` | `200` | Working |
| `/api/admin/matches` | `GET` | `404` | Still not implemented |

## Root Cause That Was Fixed
The old failure was not a React Native form issue.

The real backend blocker was that SQL Server did not have the `kidney_app` database yet, so database-backed routes failed before any user logic ran. The backend now bootstraps the database and schema automatically during startup, which removes that failure mode for fresh SQL Server volumes.

## Verification Notes
- Health now confirms database connectivity instead of only reporting that Express is running.
- Registration and login were re-tested successfully on March 14, 2026.
- Match generation currently returns `0` matches in the tested path because only a donor profile was created during verification.

## Remaining Gaps
- `GET /api/admin/matches` is still not implemented.
- Admin review and audit-log endpoints are still pending relative to the project plan.
