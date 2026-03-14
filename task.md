# Kidney Donation Mobile App for Sri Lanka - Project Plan

## Project Name
Kidney Donation Matching App Sri Lanka

## Project Goal
Build a mobile application using React Native that helps connect kidney donors and recipients in Sri Lanka through a safe pre-screening and matching system.

This app is not a final medical decision system. It is only a screening and coordination platform. Final approval must always be done by hospitals, doctors, transplant specialists, and legal authorities.

## Main Purpose
The main purpose of this app is to:
- allow donors and recipients to register
- collect important medical and profile details
- perform a rule-based kidney matching process
- rank possible matches
- show match results clearly
- allow admin or hospital-side review
- keep the system simple, clean, and easy to demo

## Main Users
1. Donor
2. Recipient
3. Admin / Hospital Coordinator

## Core Idea
The system should first filter unsafe or impossible matches, then score the remaining candidates.

Matching should be based on:
- blood group compatibility
- crossmatch result
- HLA / tissue matching
- donor health suitability
- recipient urgency
- consent and legal readiness
- hospital / location readiness

## Recommended Tech Stack
### Mobile App
- React Native
- Expo
- TypeScript
- React Navigation
- React Hook Form
- Zod for validation
- Zustand or Redux Toolkit for state management
- Axios for API calls

### Backend
- Node.js
- Express.js
- TypeScript

### Database
- PostgreSQL

### Authentication
- JWT based auth

### Admin Panel
- simple web dashboard later if needed
- for now backend APIs are enough

## Important Rule
Do not overengineer this project.
Keep it simple, structured, and demo-friendly.
This is a student project / MVP.
Avoid advanced AI, machine learning, microservices, Docker, Kubernetes, payment gateways, and unnecessary complexity.

---

# Phase 1 - Project Setup

## Goal
Set up a clean full-stack foundation.

## Tasks
- create React Native app using Expo with TypeScript
- set up folder structure
- set up Express backend with TypeScript
- set up PostgreSQL database
- configure environment variables
- configure linting and formatting
- create README files
- create clean API structure
- create health check endpoint
- create base navigation structure in mobile app

## Deliverables
- frontend app runs
- backend runs
- database connected
- health endpoint works

---

# Phase 2 - Database Design

## Goal
Create the initial relational database schema.

## Main Entities
### users
- id
- full_name
- email
- password_hash
- phone
- nic
- role (donor, recipient, admin)
- district
- created_at
- updated_at

### donor_profiles
- id
- user_id
- blood_group
- age
- gender
- donor_type
- health_status
- hla_data
- crossmatch_status
- kidney_function_status
- infection_screening_status
- consent_status
- hospital_name
- availability_status
- created_at
- updated_at

### recipient_profiles
- id
- user_id
- blood_group
- age
- gender
- urgency_level
- hla_data
- crossmatch_status
- dialysis_status
- waiting_time_months
- medical_readiness_status
- hospital_name
- created_at
- updated_at

### matches
- id
- donor_id
- recipient_id
- compatibility_score
- match_status
- match_reason
- reviewed_by_admin
- created_at
- updated_at

### audit_logs
- id
- action_type
- actor_user_id
- target_id
- description
- created_at

## Deliverables
- SQL schema or migration files
- database tables created
- relations properly connected

---

# Phase 3 - Authentication and User Management

## Goal
Allow users to create accounts and log in.

## Features
- register as donor or recipient
- login
- JWT authentication
- protected routes
- get current user profile
- logout on frontend

## Deliverables
- auth API complete
- login screen
- register screen
- role-based navigation

---

# Phase 4 - Profile Creation

## Goal
Allow donors and recipients to complete their medical and personal profiles.

## Donor Profile Fields
- full name
- age
- gender
- district
- blood group
- donor type
- health status
- HLA data
- crossmatch status
- kidney function status
- infection screening status
- consent status
- hospital name
- phone number

## Recipient Profile Fields
- full name
- age
- gender
- district
- blood group
- urgency level
- HLA data
- crossmatch status
- dialysis status
- waiting time in months
- medical readiness status
- hospital name
- phone number

## Deliverables
- donor profile form
- recipient profile form
- backend profile APIs
- validation for all fields

---

# Phase 5 - Matching Algorithm

## Goal
Implement the kidney matching logic.

## Matching Method
Use:
1. hard filters
2. weighted scoring

## Step 1 - Hard Filters
Reject or block matches if:
- blood group incompatible
- consent missing
- donor health status is unfit
- recipient medical readiness is unfit
- crossmatch is positive

## Step 2 - Weighted Score
If hard filters pass, calculate score using:
- blood group compatibility
- HLA match quality
- crossmatch negative or pending
- donor health suitability
- recipient urgency
- waiting time
- district / hospital proximity

## Example Score Weights
- blood group compatibility = 30
- HLA match = 20
- crossmatch = 20
- donor health = 10
- urgency = 10
- waiting time = 5
- location / hospital = 5

Total = 100

## Match Status Rules
- 85 to 100 = Strong Match
- 70 to 84 = Good Match
- 50 to 69 = Possible Match
- below 50 = Weak Match
- failed hard filter = Not Eligible

## Deliverables
- backend matching service
- endpoint to generate matches
- endpoint to fetch matches for a user
- score explanation in response

---

# Phase 6 - Mobile App Screens

## Goal
Create the main mobile UI.

## Required Screens
### Public
- splash screen
- onboarding screen
- login screen
- register screen

### Donor
- donor dashboard
- create/edit donor profile
- view matches
- match details
- account/settings

### Recipient
- recipient dashboard
- create/edit recipient profile
- view matches
- match details
- account/settings

### Admin
- admin dashboard
- list all donors
- list all recipients
- list all matches
- review match details
- approve / hold / reject match

## UI Requirements
- modern clean design
- simple medical-style interface
- soft colors
- good spacing
- card-based layout
- clear status badges
- easy navigation
- no clutter

---

# Phase 7 - Admin Review Features

## Goal
Allow an admin or hospital coordinator to review match results.

## Features
- view all donor profiles
- view all recipient profiles
- view match list
- see compatibility score
- see why match was accepted or rejected
- manually mark match as:
  - under review
  - approved for hospital review
  - rejected
- view simple audit log

## Deliverables
- admin APIs
- admin screens or basic admin endpoints
- status update functionality

---

# Phase 8 - Testing

## Goal
Test the app properly for demo and basic reliability.

## Testing Types
### Functional Testing
- user registration works
- login works
- donor can create profile
- recipient can create profile
- matching runs correctly
- match list displays correctly
- admin can review matches

### Validation Testing
- empty form fields should fail
- invalid blood group should fail
- invalid age should fail
- invalid role access should fail

### Algorithm Testing
Create sample donor and recipient records and verify:
- incompatible blood group gets rejected
- positive crossmatch gets rejected
- strong match gets high score
- weak match gets low score

### API Testing
- test all major endpoints
- check correct status codes
- check auth protection

## Deliverables
- test data seed script
- basic test cases
- simple QA checklist

---

# Phase 9 - Demo Data

## Goal
Create enough sample data to demonstrate the system.

## Requirements
Seed:
- 10 donors
- 10 recipients
- different blood groups
- different urgency levels
- some strong matches
- some rejected matches
- some pending review matches

## Deliverables
- database seed script
- realistic sample users
- realistic sample match outputs

---

# Phase 10 - Final Polish

## Goal
Prepare the project for submission and demo.

## Tasks
- improve UI consistency
- add loading states
- add empty states
- add error messages
- add success alerts
- improve match explanation text
- clean code
- update README
- add setup instructions
- add screenshots section placeholder

## Deliverables
- polished mobile app
- polished backend
- clean project structure
- ready for demo

---

# Non-Goals
Do not build these now:
- real hospital integration
- machine learning prediction
- payment system
- chat system
- video calls
- cloud deployment
- biometric auth
- multilingual support
- notifications
- advanced analytics
- production medical compliance features

Keep this MVP simple.

---

# Matching Logic Details

## ABO Compatibility Rules
Use a simple compatible blood group rule set for initial app logic.

### Suggested Simplified Compatibility
- O donor -> O, A, B, AB recipient
- A donor -> A, AB recipient
- B donor -> B, AB recipient
- AB donor -> AB recipient

## Hard Filter Conditions
A match is immediately not eligible if:
- donor consent_status is false
- donor health_status is "unfit"
- recipient medical_readiness_status is "unfit"
- blood groups are incompatible
- crossmatch_status is "positive"

## HLA Matching
For MVP, use simplified HLA scoring:
- high = 20
- medium = 10
- low = 5
- unknown = 0

## Crossmatch Scoring
- negative = 20
- pending = 5
- positive = reject

## Donor Health Scoring
- excellent = 10
- good = 8
- fair = 5
- poor/unfit = reject or 0 based on rule

## Urgency Scoring
- critical = 10
- high = 8
- medium = 5
- low = 2

## Waiting Time Scoring
- 24+ months = 5
- 12-23 months = 3
- 6-11 months = 2
- below 6 months = 1

## Location Scoring
- same district = 5
- nearby district = 3
- far district = 1

---

# Suggested Folder Structure

## Frontend
- src
  - api
  - components
  - constants
  - hooks
  - navigation
  - screens
  - store
  - types
  - utils

## Backend
- src
  - config
  - controllers
  - routes
  - services
  - middleware
  - models
  - utils
  - types

---

# API Modules
Build these modules:
- auth
- users
- donor profiles
- recipient profiles
- matching
- admin

---

# Priority Order
Build in this exact order:
1. backend setup
2. database schema
3. auth
4. donor and recipient profile CRUD
5. matching algorithm
6. match listing APIs
7. frontend auth screens
8. frontend profile screens
9. frontend match screens
10. admin review
11. seed data
12. polish

---

# Quality Rules for Codex
- use TypeScript everywhere
- keep code simple and readable
- avoid unnecessary abstractions
- do not add features not mentioned here
- create reusable components where sensible
- write clean folder structure
- add comments only where helpful
- use consistent naming
- keep UI modern and minimal
- focus on MVP completion first

---

# Final Outcome
By the end, the system should allow:
- donor registration
- recipient registration
- profile completion
- automatic kidney pre-screening and matching
- ranked match results
- admin review of matches
- clean mobile demo flow

This project should feel like a real, structured healthcare coordination MVP, but still remain simple enough for a student project.
