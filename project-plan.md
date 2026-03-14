# Kidney Donation Matching App Sri Lanka

## Project Plan

## 1. Objective
Build an MVP full-stack kidney donation matching system with:
- a React Native mobile app for donors and recipients
- a Node.js + Express backend API
- a SQL Server database
- a simple admin review flow

This system is a pre-screening and coordination platform only. It does not replace hospital, legal, or medical approval.

## 2. Scope

### In Scope
- donor and recipient registration
- JWT-based authentication
- donor and recipient profile creation
- rule-based matching with hard filters and weighted scoring
- match listing and match details
- admin review and match status updates
- demo seed data
- basic testing and documentation

### Out of Scope
- hospital integrations
- AI or machine learning
- chat, video, payments, notifications
- cloud deployment and production-grade infrastructure
- advanced compliance workflows

## 3. Tech Stack

### Frontend
- Expo
- React Native
- TypeScript
- React Navigation
- React Hook Form
- Zod
- Zustand
- Axios

### Backend
- Node.js
- Express
- TypeScript
- JWT authentication

### Database
- SQL Server

## 4. Proposed Repository Structure

```text
/
  mobile/
    src/
      api/
      components/
      constants/
      hooks/
      navigation/
      screens/
      store/
      types/
      utils/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      types/
      utils/
    tests/
  docs/
```

## 5. Delivery Phases

### Phase 1: Foundation
Goal:
Set up the monorepo-style project structure and confirm frontend, backend, and database can run locally.

Tasks:
- initialize Expo app with TypeScript in `mobile/`
- initialize Express app with TypeScript in `backend/`
- configure linting, formatting, and environment files
- add SQL Server connection setup
- create backend health check endpoint
- create base mobile navigation
- add root documentation

Acceptance Criteria:
- mobile app starts successfully
- backend server starts successfully
- backend health endpoint returns 200
- database connection is configured and verified

### Phase 2: Database Schema
Goal:
Define the relational data model for users, donor profiles, recipient profiles, matches, and audit logs.

Tasks:
- create initial SQL schema or migrations
- define table relationships and indexes
- add database enums or constrained string fields where appropriate
- document schema assumptions

Acceptance Criteria:
- all planned tables exist
- foreign keys are valid
- schema supports required auth, profiles, matches, and admin review flows

### Phase 3: Authentication
Goal:
Implement secure account creation and login for donor and recipient roles.

Tasks:
- create register API
- create login API
- hash passwords
- issue JWTs
- add auth middleware
- add current-user endpoint
- build login and register screens

Acceptance Criteria:
- users can register and log in
- protected endpoints reject unauthenticated requests
- role is available in authenticated user context

### Phase 4: Profile Management
Goal:
Allow donors and recipients to create and update their medical and personal profiles.

Tasks:
- build donor profile CRUD APIs
- build recipient profile CRUD APIs
- validate request bodies with Zod or equivalent
- create donor and recipient profile screens in mobile app
- show profile completion state in dashboards

Acceptance Criteria:
- donor and recipient data can be created, viewed, and updated
- invalid inputs are rejected with clear errors
- frontend forms submit and display saved data correctly

### Phase 5: Matching Engine
Goal:
Implement the rule-based kidney matching logic defined in `task.md`.

Tasks:
- encode ABO compatibility rules
- implement hard-filter rejection rules
- implement weighted score calculation
- generate score explanations
- create endpoint to generate or refresh matches
- create endpoint to list matches by user

Acceptance Criteria:
- incompatible cases are rejected correctly
- eligible matches receive a score out of 100
- match status categories map correctly to score ranges
- response includes reasons for acceptance or rejection

### Phase 6: Mobile App Core Screens
Goal:
Build the end-user mobile flow for donors and recipients.

Tasks:
- splash and onboarding screens
- login and register screens
- donor dashboard
- recipient dashboard
- profile create/edit screens
- match list screen
- match details screen
- settings/account screen

Acceptance Criteria:
- each role can complete the core flow from login to viewing matches
- navigation is role-aware
- loading, empty, and error states exist for main screens

### Phase 7: Admin Review
Goal:
Allow admins or hospital coordinators to inspect and update match decisions.

Tasks:
- create admin-protected APIs
- list donors, recipients, and matches
- view compatibility details and reasons
- update match status to under review, approved, hold, or rejected
- store audit log entries

Acceptance Criteria:
- admins can inspect all key records
- match status changes are persisted
- audit logs capture important review actions

### Phase 8: Testing
Goal:
Cover the MVP with enough tests and QA checks for demo reliability.

Tasks:
- add backend endpoint tests
- add matching logic unit tests
- add validation tests
- add auth protection tests
- create manual QA checklist

Acceptance Criteria:
- core flows have automated test coverage
- major validation failures are tested
- matching rules are verified with sample inputs

### Phase 9: Demo Data
Goal:
Prepare realistic records for a clean demonstration.

Tasks:
- create seed script
- generate at least 10 donors and 10 recipients
- include strong, weak, rejected, and pending-review examples

Acceptance Criteria:
- seed data loads cleanly
- demo data produces visible variety in match outcomes

### Phase 10: Final Polish
Goal:
Make the app demo-ready and easier to present.

Tasks:
- improve UI consistency
- improve success and error messaging
- tighten match explanation copy
- clean unused code
- finalize setup documentation
- add screenshots placeholder section

Acceptance Criteria:
- app looks consistent
- common edge states are handled
- repository is ready for submission/demo

## 6. Build Order
Work should follow this order:
1. backend setup
2. database schema
3. authentication
4. donor and recipient profile CRUD
5. matching algorithm
6. match listing APIs
7. frontend auth screens
8. frontend profile screens
9. frontend match screens
10. admin review
11. seed data
12. polish

## 7. MVP Backlog

### Backend
- project bootstrap
- environment config
- health endpoint
- auth module
- users module
- donor profiles module
- recipient profiles module
- matching module
- admin module
- audit logging
- seed script

### Frontend
- navigation shell
- auth screens
- donor flow
- recipient flow
- match list and details
- status badges and cards
- settings/account

### Data and Rules
- schema/migrations
- blood group compatibility rules
- score weights
- district proximity rule
- match explanation formatter

## 8. Risks and Controls
- Medical oversimplification: keep all matching explanations labeled as pre-screening only.
- Scope creep: do not add non-goal features before MVP completion.
- Data inconsistency: keep validation centralized and shared where practical.
- Demo failure risk: prioritize seed data, health checks, and happy-path flows early.

## 9. Definition of Done
The MVP is complete when:
- users can register and log in as donor or recipient
- both roles can complete profiles
- the backend can calculate and store matches
- users can view ranked matches and reasons
- admin can review and update match status
- demo seed data works
- setup instructions are clear enough to run locally

## 10. Immediate Next Steps
1. create the project folders: `mobile/`, `backend/`, and `docs/`
2. scaffold Expo + Express TypeScript apps
3. configure SQL Server connection and environment files
4. add health check endpoint
5. commit the initial foundation before moving to schema work
