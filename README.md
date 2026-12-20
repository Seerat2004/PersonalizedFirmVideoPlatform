# PersonalizedFirmVideoPlatform
Document Control

Field

Details

Project

Personalized Firm Video Generation Platform

Document

Technical Project Documentation

Module

Backend Development and Database Management

Team role

Member 1

Version

1.0 – Initial documentation

Status

Backend foundation and database setup in progress

Last updated

18 December 2026

Documentation note: This document separates implemented work from planned work. Database columns not yet confirmed are explicitly marked as pending verification.

1. Project Overview

1.1 Introduction

The Personalized Firm Video Generation Platform is a data-driven web application designed to generate customized promotional videos for individual financial firms. Each firm user logs in with separate credentials and accesses a firm-specific dashboard. The platform uses registered business information, services, category and approved statistics to create a personalized promotional video.

The video-generation process combines AI-based script generation, text-to-speech, template-based video generation and audio/video processing. Video metadata is stored in PostgreSQL, while the actual video file is stored separately.

1.2 Main Objectives

Develop secure authentication for multiple firms.

Maintain separate firm profiles and approved account information.

Generate personalized promotional scripts using AI.

Convert generated scripts into speech.

Create videos using predefined templates.

Combine audio and video assets into a final MP4 file.

Store video metadata and generation status in the database.

Reuse valid existing videos and regenerate when required.

Provide a firm-specific dashboard.

Prevent one firm from accessing another firm's information.

1.3 Initial Firm Categories

Retirement Planning

Donor-Advised Funds (DAF)

Equity

Mutual Funds

2. Initial Research and Planning

2.1 Requirement Analysis

Module

Responsibility

Authentication

Registration, login and secure API access.

Firm Management

Store and retrieve firm profile information.

AI Script Generation

Generate personalized promotional scripts.

Audio and Video Generation

Convert scripts into audio and produce videos.

Dashboard and Video Management

Display firm details and manage generated video metadata.

2.2 Technology Selection

Requirement

Selected Technology

Purpose

Backend runtime

Node.js

Server-side JavaScript execution.

Backend framework

Express.js

REST API development and routing.

Database

PostgreSQL

Structured relational data storage.

Database driver

pg

Node.js–PostgreSQL communication.

Password security

bcrypt

Password hashing.

Authentication

JSON Web Token (JWT)

Authenticated access to protected APIs.

Environment configuration

dotenv

Load configuration and secrets from environment variables.

Cross-origin access

CORS

Configure frontend/backend cross-origin requests.

Request validation

express-validator

Validate incoming API data.

API documentation

Swagger UI / swagger-jsdoc

Document and test APIs.

AI script generation

NVIDIA NIM

Generate customized scripts.

Text-to-speech

Kokoro TTS

Convert scripts into speech.

Video generation

Creatomate

Generate videos using templates.

Video processing

FFmpeg

Merge and process audio/video.

Prototype video storage

Local storage

Store generated MP4 files during the prototype.

Database decision: The initial proposal referenced SQL Server. PostgreSQL was selected during implementation, and the backend database configuration uses PostgreSQL.

2.3 Why PostgreSQL?

Relational storage suits users, firms, statistics and video metadata.

Supports primary keys, foreign keys, unique constraints and transactions.

Supports joins and structured SQL queries.

Integrates with Node.js through the pg package.

Provides a practical foundation for the prototype and future expansion.

2.4 Why Node.js and Express.js?

Node.js provides the JavaScript runtime for the backend, while Express.js simplifies REST API development. Express middleware supports request parsing, authentication, authorization and validation. The backend can also integrate with PostgreSQL and the AI/video services.

3. Overall System Workflow

A firm user opens the application.

The user logs in using registered credentials.

The backend verifies the credentials and generates a JWT.

The client sends the token when accessing protected APIs.

The backend identifies the authenticated user from the verified token.

The backend checks which firm the user is authorized to access.

The firm's profile and approved statistics are retrieved.

The system checks whether a valid generated video already exists.

If a valid video exists, it is reused.

Otherwise, the system generates a personalized script, creates speech, renders the video and processes the final output.

The final MP4 is stored and its metadata is saved in PostgreSQL.

The dashboard displays firm information and the generated video.

3.1 Video Reuse and Regeneration

A valid existing video should be reused when it is available and corresponds to the current firm data. Regeneration may be required when no video exists, the stored file is missing or invalid, relevant firm data changes, or an authorized user explicitly requests regeneration.

Status

Meaning

pending

A video-generation request has been created.

processing

Video generation is in progress.

ready

The final video is available.

failed

Video generation failed.

4. Team Work Distribution

Member

Responsibility

Main Technologies

Member 1

Backend, database, authentication, firm authorization and dashboard APIs.

Node.js, Express.js, PostgreSQL, JWT

Member 2

AI script generation and text-to-speech.

NVIDIA NIM, Kokoro TTS

Member 3

Video generation, merging, processing and storage integration.

Creatomate, FFmpeg

4.1 Member 1 – Backend and Database

Configure the Node.js backend and PostgreSQL connectivity.

Create and maintain the database schema.

Implement registration, login, password hashing and JWT authentication.

Implement firm-level authorization.

Develop firm profile and statistics APIs.

Develop dashboard and video metadata APIs.

Integrate other team members' modules through agreed API contracts.

5. Backend Architecture

5.1 Request Processing Flow

The general request flow is:

server.js  →  Routes  →  Middleware (if required)  →  Controllers  →  Database

Layer

Responsibility

server.js

Initializes Express, configures middleware, registers routes and starts the server.

Routes

Maps HTTP endpoints to middleware and controller functions.

Middleware

Performs cross-cutting checks such as JWT authentication, firm authorization and validation.

Controllers

Contain request-handling and business logic and prepare API responses.

Database layer

Uses the PostgreSQL connection pool to execute SQL queries.

PostgreSQL

Stores user, firm, statistics, relationship and video metadata records.

Important: Middleware is used only when required. Login does not require an existing JWT. Protected firm endpoints execute authentication and authorization middleware before the controller. In the current implementation, the firm route still contains a direct database query; moving that query into a controller is a planned cleanup.

5.2 Current Folder Structure

PersonalizedFirmVideoPlatform/
│
├── config/
│   ├── db.js
│   └── swagger.js
│
├── controllers/
│   └── authController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── firmAuthorization.js
│
├── routes/
│   ├── authRoutes.js
│   └── firmRoutes.js
│
├── models/                 (reserved for future use)
├── services/               (reserved for future use)
│
├── .env
├── .gitignore
├── package.json
└── server.js

6. Database Design

6.1 Database Configuration

Property

Value

Database system

PostgreSQL

Database name

personalized_firm_video

Node.js driver

pg

Tables created

users, firms, user_firms, firm_statistics, generated_videos

6.2 Table: users

Purpose: Stores registered user identity and authentication information.

Column

Data type / constraint

Purpose

user_id

BIGINT, GENERATED ALWAYS AS IDENTITY, PRIMARY KEY

Unique user identifier.

full_name

VARCHAR(150), NOT NULL

User's full name.

email

VARCHAR(255), UNIQUE, NOT NULL

Login email.

password_hash

TEXT, NOT NULL

Bcrypt password hash.

created_at

TIMESTAMP, DEFAULT CURRENT_TIMESTAMP

Registration timestamp.

Security note: Passwords are stored as bcrypt hashes, not plain-text values.

6.3 Table: firms

Purpose: Stores firm profile and business information. The following columns have been confirmed from the schema details shared so far. Other columns must be checked against the live database before being documented.

Column

Data type / constraint

Purpose

firm_id

BIGINT, GENERATED ALWAYS AS IDENTITY

Firm identifier; primary-key status should be verified from the complete schema.

business_name

VARCHAR(200), NOT NULL

Firm's business name.

business_type

VARCHAR(50), NOT NULL

Firm's business category.

Planned profile information includes contact details, location, description, services and subtype. Do not assume these columns exist until the actual schema is inspected.

6.4 Table: user_firms

Purpose: Maps users to the firms they are permitted to access. This mapping supports firm-level authorization.

Column

Purpose

user_id

References the associated user.

firm_id

References the associated firm.

The exact column types, foreign-key definitions, uniqueness constraints and cardinality should be confirmed using the live table definition.

6.5 Table: firm_statistics

Purpose: Stores approved statistics associated with a firm. These statistics may be displayed on the dashboard and used in personalized video content. The exact columns and data types are pending verification.

6.6 Table: generated_videos

Purpose: Stores metadata about generated videos. The actual MP4 file is stored separately; PostgreSQL stores the record needed to identify and manage it.

Planned field

Purpose

Video ID

Unique video record identifier.

Firm ID

Firm associated with the video.

Video URL / storage key

Location or key used to retrieve the video.

Status

pending, processing, ready or failed.

Version

Video version number.

Created At

Record creation timestamp.

Updated At

Last update timestamp.

Error Message

Failure details, when applicable.

These are planned metadata fields, not a verified transcription of the current generated_videos table.

6.7 Conceptual Database Relationships

users
  |
  | user_id
  |
user_firms
  |
  | firm_id
  |
firms
  |
  ├── firm_statistics
  |
  └── generated_videos

Conceptually, users are associated with firms through user_firms. A firm may have multiple statistics records and multiple video records or versions. The exact cardinalities and foreign-key constraints must be checked against the database.

7. PostgreSQL Connection Pool

File: config/db.js

const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

pool.on("connect", () => {
    console.log("Connected to PostgreSQL!");
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error);
});

module.exports = pool;

7.1 Purpose of Pool

The Pool class from the pg package manages and reuses database connections. It avoids the overhead of repeatedly opening and closing a database connection for every API request. pool.query() acquires a connection, executes the query and releases it for reuse.

7.2 Example Query

const pool = require("../config/db");

const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
);

$1 is a parameter placeholder and [email] supplies its value. Parameterized queries help prevent SQL injection. Returned records are available in result.rows.

8. Environment Configuration and Security

File: .env

PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=personalized_firm_video
DB_USER=postgres
DB_PASSWORD=YOUR_DATABASE_PASSWORD
JWT_SECRET=YOUR_PRIVATE_RANDOM_SECRET

The values above are placeholders. Actual credentials must remain private and must not be added to source control.

8.1 .gitignore

node_modules/
.env

Never commit .env or expose database passwords and JWT secrets.

Use strong, private secrets for JWT signing.

Use parameterized SQL queries.

Validate request data before processing it.

Do not trust a firm ID supplied by the client without checking authorization.

Return safe error messages to clients; keep detailed diagnostics in server logs.

9. Authentication Implementation

9.1 Registration

File: controllers/authController.js

Receive fullName, email and password.

Check required fields.

Check whether the email is already registered.

Hash the password using bcrypt.

Insert the user record into PostgreSQL.

Return the newly created user's non-sensitive information.

const hashedPassword = await bcrypt.hash(password, 12);

9.2 Login

Receive email and password.

Find the user by email.

Retrieve the stored password hash.

Compare the entered password with the hash using bcrypt.

Generate a JWT after successful verification.

Return the token and user information.

const token = jwt.sign(
    { userId: user.user_id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

9.3 JWT Authentication Middleware

File: middleware/authMiddleware.js

Read the Authorization header.

Check that it contains a Bearer token.

Verify the token signature using the JWT secret.

Reject invalid or expired tokens.

Attach the verified user ID to req.user.

Continue to the next middleware or route handler.

10. Firm-Level Authorization

File: middleware/firmAuthorization.js

Authentication identifies the user. Authorization checks whether that user is permitted to access a requested firm.

SELECT 1
FROM user_firms
WHERE user_id = $1 AND firm_id = $2;

Read the authenticated user ID from req.user.

Read the requested firm ID from the route parameter.

Validate the firm ID.

Check the user_firms relationship in PostgreSQL.

Continue if a mapping exists.

Return HTTP 403 if the user is not authorized.

This prevents a user from accessing another firm's data simply by changing the firm ID in a URL.

11. API Documentation Using Swagger

Swagger is being used as the primary interactive API documentation and testing interface.

npm install swagger-ui-express swagger-jsdoc

The Swagger configuration is maintained in config/swagger.js. It defines OpenAPI 3.0 metadata, the local development server and Bearer JWT authentication.

Local Swagger URL: http://localhost:5000/api-docs

Method

Endpoint

Purpose

Authentication

POST

/api/auth/register

Register a user.

Not required

POST

/api/auth/login

Log in and receive a JWT.

Not required

GET

/api/auth/profile

Retrieve authenticated user information.

JWT required

GET

/api/firms/{firmId}

Retrieve firm details after access check.

JWT + firm authorization

Implementation note: Swagger configuration and route documentation have been added. The Swagger page and all endpoint responses must be verified in the running application before being marked fully tested.

12. Development Environment and Dependencies

Tool / package

Purpose

Windows 11

Development operating system.

Visual Studio Code

Code editor and terminal.

Node.js 22

JavaScript runtime.

PostgreSQL

Relational database.

psql

PostgreSQL command-line interface.

Express

Backend framework.

pg

PostgreSQL driver.

bcrypt

Password hashing.

cors

Cross-origin resource sharing.

dotenv

Environment variable loading.

jsonwebtoken

JWT creation and verification.

express-validator

Request validation.

swagger-ui-express

Swagger UI.

swagger-jsdoc

Generate OpenAPI documentation from comments.

nodemon

Restart server during development.

12.1 Installation Commands

npm install express pg bcrypt cors dotenv jsonwebtoken express-validator
npm install swagger-ui-express swagger-jsdoc
npm install -D nodemon

13. Development Tasks and Steps Followed

Task 1 – Project Requirement Analysis

Reviewed the project overview and workflow.

Identified authentication, firm data, AI, audio, video and dashboard requirements.

Selected the initial technology stack.

Divided responsibilities across three team members.

Defined preliminary module boundaries.

Status: Completed.

Task 2 – Backend Project Setup

Created the project directory and initialized Node.js.

Installed Express and supporting packages.

Created the initial folder structure.

Created server.js and configured Express.

Added CORS and JSON request parsing.

Status: Completed.

Task 3 – PostgreSQL Installation and Database Creation

Installed PostgreSQL and configured the executable path.

Verified installation using psql --version.

Connected to PostgreSQL and created personalized_firm_video.

Created the five project tables.

Verified table names and inspected table structures.

Status: Database created and table structures were checked. Full schema transcription remains pending.

Task 4 – PostgreSQL Connection Integration

Installed the pg package.

Created config/db.js and configured the Pool.

Added database settings to .env.

Added connection and error event handlers.

Exported the pool and tested database connectivity through the server.

Status: Completed; database connectivity was reported as successful.

Task 5 – Registration and Login APIs

Created controllers/authController.js.

Implemented required-field checks and duplicate-email checks.

Integrated bcrypt password hashing.

Inserted user information into PostgreSQL.

Implemented login lookup, password comparison and JWT creation.

Resolved an initial request-body issue by enabling express.json() before route registration.

Status: Registration was successfully tested. Login implementation exists; final test result should be confirmed.

Task 6 – JWT Authentication Middleware

Created middleware/authMiddleware.js.

Read and verified Bearer tokens.

Handled invalid and expired token errors.

Attached the verified user ID to req.user.

Added a protected profile endpoint.

Status: Implemented; test cases remain to be verified.

Task 7 – Firm-Level Authorization

Created middleware/firmAuthorization.js.

Read authenticated user ID and requested firm ID.

Validated the firm ID.

Checked the user_firms mapping.

Created test user and firm data and inserted their relationship.

Status: Middleware and test mapping implemented; endpoint behavior remains to be tested.

Task 8 – Swagger API Documentation

Installed swagger-ui-express and swagger-jsdoc.

Created config/swagger.js.

Configured OpenAPI and Bearer authentication.

Added Swagger comments to authentication and firm routes.

Registered Swagger UI in server.js.

Corrected an initialization-order issue by creating the Express app before registering Swagger middleware.

Status: Configuration implemented; Swagger UI and API tests remain to be verified.

14. Current Implementation Status

Component

Current status

Requirement analysis and technology selection

Completed

Node.js project setup

Completed

PostgreSQL installation and database creation

Completed

Five database tables

Created; full schema verification pending

Database connection pool

Implemented and tested

User registration

Implemented and tested

User login

Implemented; final test to verify

Password hashing

Implemented

JWT generation

Implemented

JWT middleware

Implemented; tests pending

Firm authorization middleware

Implemented; endpoint tests pending

User-firm test mapping

Inserted

Firm details endpoint

Implemented; endpoint test pending

Swagger configuration

Implemented; UI verification pending

Firm profile update APIs

Pending

Firm statistics APIs

Pending

Dashboard APIs

Pending

Video metadata APIs

Pending

AI/audio/video integration

Pending

End-to-end testing

Pending

15. Remaining Development Roadmap

Phase 1 – Complete Authentication and Authorization Testing

Open Swagger UI at /api-docs.

Test registration and login.

Authorize Swagger using the returned JWT.

Test the protected profile endpoint.

Test firm details for an assigned firm.

Test missing, invalid and expired tokens.

Test access to an unassigned firm.

Phase 2 – Firm Profile Management

Inspect the complete firms table schema.

Implement firm retrieval and update operations.

Validate incoming data.

Enforce firm authorization for reads and writes.

Phase 3 – Firm Statistics Management

Inspect firm_statistics schema.

Design statistics retrieval and update APIs.

Expose only approved statistics to dashboard and video workflows.

Phase 4 – Dashboard APIs

Retrieve firm profile and statistics.

Retrieve video metadata.

Combine relevant information into a dashboard response.

Apply authentication and firm authorization.

Phase 5 – Video Metadata Management

Inspect generated_videos schema.

Create video metadata APIs.

Track pending, processing, ready and failed states.

Store video storage keys or URLs.

Maintain versions and handle failed attempts.

Implement video reuse and regeneration checks.

Phase 6 – Team Integration

Agree on API contracts before connecting modules.

Connect the backend with script and audio generation.

Connect the backend with video rendering and processing.

Persist final video metadata and expose authorized retrieval.

Phase 7 – Testing and Final Integration

Test APIs, database relationships and authorization.

Test validation and error handling.

Test AI, audio and video integrations.

Verify video storage and retrieval.

Run the complete user workflow.

16. Proposed Integration Contracts

The following are initial example contracts to help team members develop independently. They are proposed interfaces, not confirmed external-service response formats.

16.1 Firm Information

{
  "firmId": 1,
  "firmName": "Demo Financial Firm",
  "category": "Retirement Planning",
  "description": "Financial planning services",
  "services": [],
  "statistics": {
    "accounts": 1200
  }
}

16.2 Script and Audio Output

{
  "script": "Generated promotional script",
  "audioPath": "storage/audio/firm-1.mp3",
  "status": "ready"
}

16.3 Video Output

{
  "firmId": 1,
  "videoPath": "storage/videos/firm-1.mp4",
  "status": "ready"
}

17. Important Security Considerations

Store bcrypt password hashes rather than plain-text passwords.

Use JWT authentication for protected endpoints.

Verify JWT tokens on every protected request.

Check firm access through the user_firms relationship.

Never trust a client-supplied firm ID without authorization.

Use parameterized SQL queries.

Keep credentials and API keys in environment variables.

Validate incoming request data.

Avoid exposing internal database errors to clients.

Restrict access to approved firm statistics and generated videos.

18. Useful Development Commands

18.1 Node.js

node server.js
npx nodemon server.js
npm install

18.2 PostgreSQL

psql -U postgres -d personalized_firm_video

\l
\dt
\d users

SELECT user_id, full_name, email, created_at FROM users;
SELECT * FROM firms;
SELECT * FROM user_firms;

\q

18.3 Swagger

http://localhost:5000/api-docs

19. Conclusion

The Personalized Firm Video Generation Platform is being developed as a modular application combining secure backend development, relational database management, AI-generated content, speech synthesis and automated video processing.

The backend foundation has been established using Node.js, Express.js and PostgreSQL. Database connectivity, user registration, password hashing, JWT generation, firm-level authorization and initial Swagger documentation have been implemented.

The next priority is to complete authentication and authorization testing, verify the full database schema, and then implement firm profile, statistics, dashboard and video metadata APIs.

Development is proceeding incrementally: each module is configured, implemented, tested and documented before the next module is started.

20. Documentation Maintenance Log

Version

Date

Changes

1.0

18 December 2026

Initial project overview, research, architecture, database design, implementation steps, progress and roadmap.

Update this document whenever a new API, database change, integration, test result or architectural decision is completed. Replace planned schema descriptions with verified PostgreSQL definitions as they become available.



//******************** Prompt ****************************
# MASTER PROJECT PROMPT
# Personalized Firm Video Generation Platform

I want you to act as a Senior Full-Stack Software Architect, Backend Developer, Database Designer and Technical Mentor.

I am developing a project called **Personalized Firm Video Generation Platform**. I want you to understand the complete project, its architecture, requirements, technology stack, development progress and team responsibilities before helping me with implementation.

Your responsibility is to help me develop this project professionally, step by step, using clean architecture, secure coding practices and detailed technical explanations.

Do not start coding immediately. First understand the project requirements and architecture described below.

---

# 1. PROJECT OVERVIEW

## Project Name
Personalized Firm Video Generation Platform

## Project Description

The Personalized Firm Video Generation Platform is a data-driven web application designed to generate customized promotional videos for individual financial firms.

The platform will allow different firms to log in using their own credentials and access their personalized dashboard.

Based on the firm's registered information, business category, services and approved account statistics, the system will automatically generate a customized promotional video.

Instead of manually creating promotional videos for every firm, the platform automates the process using:

- AI-based script generation.
- Text-to-speech technology.
- Template-based video generation.
- Audio/video processing.
- Database-driven personalization.

Each firm's video should contain:

1. A common introduction.
2. A firm-specific introduction.
3. Information about the firm's services.
4. Approved firm-specific statistics.
5. A customized promotional presentation.

The platform should also maintain video metadata and reuse previously generated videos whenever possible.

---

# 2. MAIN PROJECT OBJECTIVES

The application should:

1. Support multiple firms.
2. Provide secure user registration and login.
3. Maintain separate firm profiles.
4. Associate users with authorized firms.
5. Store firm-specific information and statistics.
6. Generate customized scripts using AI.
7. Convert scripts into speech.
8. Generate videos using predefined templates.
9. Merge audio and video using FFmpeg.
10. Store generated videos.
11. Maintain video metadata and generation status.
12. Reuse existing videos when they are valid.
13. Regenerate videos when relevant firm information changes.
14. Provide a personalized dashboard for each firm.
15. Ensure that one firm cannot access another firm's data.

---

# 3. FIRM CATEGORIES

The initial prototype supports four categories:

1. Retirement Planning
2. Donor-Advised Funds (DAF)
3. Equity
4. Mutual Funds

The AI-generated scripts and video content should vary according to the firm's category.

---

# 4. TECHNOLOGY STACK

The following technologies have been selected.

## Backend

- Node.js
- Express.js

## Database

- PostgreSQL

Important: The original project proposal mentioned SQL Server, but we have explicitly selected PostgreSQL for implementation. Do not switch to SQL Server.

## Authentication and Security

- bcrypt for password hashing.
- JSON Web Token (JWT) for authentication.
- CORS for cross-origin requests.
- express-validator for request validation.
- dotenv for environment variables.

## API Documentation and Testing

- Swagger UI.
- swagger-jsdoc.

Swagger is our preferred API documentation and testing interface.

## AI and Video Generation

- NVIDIA NIM for AI script generation.
- Kokoro TTS for text-to-speech.
- Creatomate for template-based video generation.
- FFmpeg for audio/video merging and processing.

## Storage

For the prototype, local file storage can be used for generated videos and audio files.

Cloud storage can be considered in a later phase.

---

# 5. TEAM WORK DISTRIBUTION

The project is divided among three members.

## MEMBER 1 – Backend and Database

This is my responsibility.

Technologies:
- Node.js
- Express.js
- PostgreSQL
- JWT
- bcrypt
- Swagger

Responsibilities:

1. Backend project setup.
2. Database creation and management.
3. PostgreSQL connection.
4. User registration and login.
5. Password hashing.
6. JWT authentication.
7. Firm-level authorization.
8. Firm profile APIs.
9. Firm statistics APIs.
10. Dashboard APIs.
11. Video metadata APIs.
12. Integration with Member 2 and Member 3.

## MEMBER 2 – AI Script and Audio Generation

Technologies:
- NVIDIA NIM
- Kokoro TTS

Responsibilities:

1. Configure NVIDIA NIM.
2. Design prompts for the four firm categories.
3. Generate personalized scripts.
4. Convert scripts into audio using Kokoro TTS.
5. Provide audio files and generation status to Member 3.

## MEMBER 3 – Video Generation and Processing

Technologies:
- Creatomate
- FFmpeg

Responsibilities:

1. Create video templates using Creatomate.
2. Generate videos using firm-specific information.
3. Integrate audio generated by Member 2.
4. Merge audio and video.
5. Process final video using FFmpeg.
6. Generate final MP4 output.
7. Store video and provide its location to Member 1.

All three members should work independently where possible and integrate using agreed API contracts.

---

# 6. COMPLETE SYSTEM WORKFLOW

The proposed application workflow is:

### Step 1: User Login

A firm user enters their registered email and password.

The backend:
- Finds the user in PostgreSQL.
- Verifies the password using bcrypt.
- Generates a JWT if credentials are correct.

### Step 2: Authentication

The frontend sends the JWT with requests to protected APIs.

The backend verifies the token and identifies the authenticated user.

### Step 3: Firm Authorization

The backend checks the user_firms table to determine which firm the user can access.

A user must not be allowed to access a firm simply by changing the firm ID in the browser or API URL.

### Step 4: Retrieve Firm Information

The backend retrieves:

- Firm name.
- Firm category.
- Firm description.
- Services.
- Approved statistics.

### Step 5: Check Existing Video

The system checks whether a valid video already exists for the firm.

If the video is valid and based on current firm data, reuse it.

Otherwise, initiate video generation.

### Step 6: AI Script Generation

Member 2's module receives firm information and generates a personalized script using NVIDIA NIM.

### Step 7: Audio Generation

The script is converted into speech using Kokoro TTS.

### Step 8: Video Generation

Member 3's module uses Creatomate to generate the video based on predefined templates.

### Step 9: Audio/Video Processing

FFmpeg combines the generated audio and video assets into the final MP4.

### Step 10: Storage and Metadata

The final video is stored separately.

The backend saves the following information in PostgreSQL:

- Firm ID.
- Video storage path or URL.
- Status.
- Version.
- Created timestamp.
- Updated timestamp.
- Error information, if applicable.

### Step 11: Dashboard

The firm's dashboard displays:

- Firm information.
- Statistics.
- Generated video.
- Video generation status.

---

# 7. VIDEO GENERATION LOGIC

The platform should avoid unnecessary video generation.

Implement logic to check whether an existing video can be reused.

Possible scenarios:

| Condition | Expected Action |
|---|---|
| No video exists | Generate a new video |
| Valid video exists | Reuse existing video |
| Firm information changed | Regenerate video |
| Video file is missing | Regenerate video |
| Video generation failed | Allow retry |
| Authorized regeneration requested | Generate a new version |

Video statuses:

- pending
- processing
- ready
- failed

The system should maintain video versions and avoid treating an incomplete or failed generation as a valid video.

---

# 8. DATABASE DESIGN

Database name:

personalized_firm_video

Database system:

PostgreSQL

The database currently contains five tables.

## 8.1 users

Purpose: Stores registered users and authentication information.

Confirmed schema:

| Column | Data Type | Constraint |
|---|---|---|
| user_id | BIGINT | GENERATED ALWAYS AS IDENTITY, PRIMARY KEY |
| full_name | VARCHAR(150) | NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password_hash | TEXT | NOT NULL |
| created_at | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP |

## 8.2 firms

Purpose: Stores firm profile information.

Confirmed columns from the current schema information:

| Column | Data Type |
|---|---|
| firm_id | BIGINT, GENERATED ALWAYS AS IDENTITY |
| business_name | VARCHAR(200), NOT NULL |
| business_type | VARCHAR(50), NOT NULL |

Additional business profile fields may include:

- Business subtype.
- Contact information.
- Location.
- Description.
- Services.

Verify the actual database schema before assuming these additional columns exist.

## 8.3 user_firms

Purpose: Maps users to firms they are authorized to access.

Conceptual columns:

| Column | Purpose |
|---|---|
| user_id | References users |
| firm_id | References firms |

This table is important for firm-level authorization.

## 8.4 firm_statistics

Purpose: Stores approved statistics for each firm.

These statistics will be used in the dashboard and personalized video generation.

The exact current columns must be inspected before writing queries.

## 8.5 generated_videos

Purpose: Stores video metadata.

The actual video file is stored separately.

Planned metadata includes:

- Video ID.
- Firm ID.
- Video URL or storage key.
- Status.
- Version.
- Created timestamp.
- Updated timestamp.
- Error message.

Verify the actual existing table schema before implementing queries.

## Database Relationships

Conceptual structure:

users
  |
  | user_id
  |
user_firms
  |
  | firm_id
  |
firms
  |
  |-- firm_statistics
  |
  |-- generated_videos

A user can be mapped to one or more firms, depending on the access rules.

A firm can have multiple statistics records and multiple video versions.

Do not assume exact cardinality or foreign-key constraints without checking the database.

---

# 9. BACKEND ARCHITECTURE

The general request flow should be:

server.js → Routes → Middleware (if required) → Controllers → Database

Explanation:

## server.js

- Initializes Express.
- Configures CORS.
- Enables JSON parsing.
- Registers routes.
- Configures Swagger.
- Starts the server.

## Routes

- Define API endpoints.
- Connect endpoints to middleware and controllers.

## Middleware

- JWT authentication.
- Firm-level authorization.
- Request validation.

## Controllers

- Contain application logic.
- Handle database operations through the database layer.
- Return API responses.

## Database

- PostgreSQL.
- Connection pool through pg.

Prefer moving database queries into controllers or appropriate service/repository modules rather than writing extensive business logic inside route files.

---

# 10. CURRENT PROJECT FOLDER STRUCTURE

The backend currently follows this structure:

PersonalizedFirmVideoPlatform/
│
├── config/
│   ├── db.js
│   └── swagger.js
│
├── controllers/
│   └── authController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── firmAuthorization.js
│
├── routes/
│   ├── authRoutes.js
│   └── firmRoutes.js
│
├── models/
│
├── services/
│
├── .env
├── .gitignore
├── package.json
└── server.js

The models and services directories are reserved for future expansion.

---

# 11. CURRENT IMPLEMENTATION DETAILS

The backend is not starting from scratch.

The following work has already been completed or implemented.

## 11.1 Backend Setup

- Created Node.js project.
- Installed Express.
- Installed required dependencies.
- Created project folders.
- Created server.js.
- Configured JSON parsing and CORS.

## 11.2 PostgreSQL Setup

- Installed PostgreSQL.
- Configured PATH.
- Verified psql installation.
- Created database personalized_firm_video.
- Created five tables:
  - users
  - firms
  - user_firms
  - firm_statistics
  - generated_videos
- Verified table creation.

## 11.3 Database Connection

Created config/db.js:

```javascript
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

pool.on("connect", () => {
    console.log("Connected to PostgreSQL!");
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error);
});

module.exports = pool;
```

The database connection was successfully tested.

## 11.4 Environment Variables

The .env file contains:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=personalized_firm_video
DB_USER=postgres
DB_PASSWORD=YOUR_PRIVATE_DATABASE_PASSWORD

JWT_SECRET=YOUR_PRIVATE_JWT_SECRET
```

Never ask me to share the actual password or JWT secret.

The .gitignore file includes:

```text
node_modules/
.env
```

## 11.5 Authentication

Created:

controllers/authController.js

Implemented:
- Registration.
- Duplicate email checking.
- bcrypt password hashing.
- Login.
- Password verification.
- JWT generation.

Registration was successfully tested.

Login implementation is present, but its final test result should be verified rather than assumed.

## 11.6 JWT Middleware

Created:

middleware/authMiddleware.js

Implemented:
- Bearer token extraction.
- JWT verification.
- Expiration handling.
- Invalid token handling.
- Authenticated user identification through req.user.

## 11.7 Firm Authorization

Created:

middleware/firmAuthorization.js

Implemented:
- User ID retrieval from authenticated request.
- Firm ID validation.
- Database lookup in user_firms.
- Access approval or rejection.

A test user and test firm have been created, and their user-firm mapping has been inserted.

## 11.8 Firm Route

Created:

routes/firmRoutes.js

A GET endpoint for retrieving firm details has been implemented with:

- JWT authentication.
- Firm authorization.
- PostgreSQL query.

The endpoint's actual test result still needs to be verified.

## 11.9 Swagger

Installed:

```bash
npm install swagger-ui-express swagger-jsdoc
```

Created:

config/swagger.js

Configured:
- OpenAPI 3.0.
- API information.
- Local development server.
- Bearer JWT authentication.

Swagger URL:

http://localhost:5000/api-docs

Swagger documentation comments have been added for registration, login and firm details endpoints.

The UI and endpoint tests must be verified.

---

# 12. INSTALLED DEPENDENCIES

Production dependencies:

```bash
npm install express pg bcrypt cors dotenv jsonwebtoken express-validator
```

Swagger dependencies:

```bash
npm install swagger-ui-express swagger-jsdoc
```

Development dependency:

```bash
npm install -D nodemon
```

Package purposes:

| Package | Purpose |
|---|---|
| express | Backend framework |
| pg | PostgreSQL driver |
| bcrypt | Password hashing |
| cors | Cross-origin access |
| dotenv | Environment variables |
| jsonwebtoken | JWT authentication |
| express-validator | Request validation |
| swagger-ui-express | Swagger interface |
| swagger-jsdoc | OpenAPI generation |
| nodemon | Automatic server restart |

---

# 13. DEVELOPMENT ROADMAP

Continue development in the following order.

## Phase 1: Finish Authentication and Authorization Testing

1. Start the backend.
2. Open Swagger UI.
3. Test registration.
4. Test login.
5. Use the JWT in Swagger authorization.
6. Test the protected profile endpoint.
7. Test firm details retrieval.
8. Test missing and invalid tokens.
9. Test unassigned firm access.

## Phase 2: Firm Profile APIs

1. Inspect the complete firms schema.
2. Implement firm retrieval.
3. Implement firm profile update.
4. Add request validation.
5. Apply firm authorization.

## Phase 3: Firm Statistics APIs

1. Inspect firm_statistics schema.
2. Implement statistics retrieval.
3. Implement authorized updates where required.
4. Ensure only approved information is exposed.

## Phase 4: Dashboard APIs

1. Retrieve firm information.
2. Retrieve firm statistics.
3. Retrieve generated video metadata.
4. Create a combined dashboard response.

## Phase 5: Video Metadata APIs

1. Inspect generated_videos schema.
2. Implement video metadata creation.
3. Implement video status updates.
4. Implement video retrieval.
5. Implement version management.
6. Implement video reuse checks.
7. Implement regeneration logic.
8. Handle failed generation.

## Phase 6: Integration

1. Integrate Member 2's script-generation module.
2. Integrate Member 2's audio output.
3. Integrate Member 3's Creatomate rendering.
4. Integrate FFmpeg processing.
5. Save the final video metadata.
6. Expose the video through authorized APIs.

## Phase 7: Final Testing

- Test all endpoints.
- Test database relationships.
- Test authentication.
- Test authorization.
- Test error handling.
- Test video generation.
- Test video retrieval.
- Test the complete application workflow.

---

# 14. INITIAL API CONTRACTS FOR TEAM INTEGRATION

These are proposed example contracts. The final contracts should be agreed upon with the respective team members.

## Firm Information Input

```json
{
  "firmId": 1,
  "firmName": "Demo Financial Firm",
  "category": "Retirement Planning",
  "description": "Financial planning services",
  "services": [],
  "statistics": {
    "accounts": 1200
  }
}
```

## Script and Audio Output

```json
{
  "script": "Generated promotional script",
  "audioPath": "storage/audio/firm-1.mp3",
  "status": "ready"
}
```

## Video Output

```json
{
  "firmId": 1,
  "videoPath": "storage/videos/firm-1.mp4",
  "status": "ready"
}
```

---

# 15. SECURITY REQUIREMENTS

Follow these rules throughout development:

1. Never store plain-text passwords.
2. Use bcrypt for password hashing.
3. Use JWT for protected API access.
4. Verify JWT on every protected request.
5. Verify firm ownership/association using user_firms.
6. Never trust a client-supplied firm ID without authorization.
7. Use parameterized SQL queries.
8. Keep secrets in environment variables.
9. Validate all incoming data.
10. Do not expose sensitive database information.
11. Restrict firm-specific statistics.
12. Ensure generated video access is authorized.
13. Handle errors securely.
14. Avoid logging credentials or tokens.

---

# 16. HOW I WANT YOU TO WORK WITH ME

This section is extremely important.

I am learning and developing the project simultaneously. I do not want you to simply generate large amounts of code without explaining the implementation.

Follow these instructions:

## Step-by-step development

- Work on one task at a time.
- Do not jump to the next task until the current task is implemented and tested.
- Give exact file names and file paths.
- Tell me exactly where to create each file.
- Provide complete copy-paste-ready code when code is required.
- Explain why each file and function is needed.
- Explain how files connect to each other.
- Explain how the request flows through the backend.
- Explain SQL queries and database relationships.
- Explain the purpose of each installed package.
- Tell me which commands to execute in the VS Code terminal.
- Tell me what output I should expect.
- Include troubleshooting guidance when relevant.

## Testing

After implementing every API:

1. Explain how to test it using Swagger.
2. Give the request body.
3. Explain required headers.
4. Explain expected response.
5. Explain possible error responses.
6. Help troubleshoot actual errors before proceeding.

Do not assume something works just because the code was written.

## Code quality

- Follow clean and maintainable architecture.
- Use async/await.
- Use parameterized SQL queries.
- Keep controllers, routes, middleware and services separated.
- Use proper HTTP status codes.
- Handle errors consistently.
- Avoid unnecessary complexity.
- Do not introduce packages without explaining why they are required.
- Do not overwrite existing working files without explaining the changes.

## Important constraints

- Use PostgreSQL, not SQL Server.
- Use Swagger as the primary API testing interface.
- Do not request my .env contents, database password or JWT secret.
- Do not assume unverified table columns.
- Inspect existing schemas before writing queries.
- Do not assume endpoints have passed testing unless I confirm.
- Preserve the current implementation instead of unnecessarily rebuilding it.
- Keep the other team members' modules independently integrable.

---

# 17. IMMEDIATE NEXT TASK

We have already created the database, connected Node.js to PostgreSQL, implemented registration and login logic, added JWT authentication, created firm authorization middleware and configured Swagger.

The next step is to verify the current implementation.

Start by helping me verify:

1. Whether the Express server starts correctly.
2. Whether Swagger opens at http://localhost:5000/api-docs.
3. Whether registration works.
4. Whether login returns a JWT.
5. Whether the protected profile endpoint works.
6. Whether firm authorization works for an assigned firm.
7. Whether an unassigned firm returns HTTP 403.

Do not rebuild these modules from scratch.

After verification, continue with the Firm Profile APIs.

---

# FINAL INSTRUCTION

Treat this as a real-world collaborative software development project.

Act as my technical mentor and senior developer.

Maintain consistency with the existing architecture and database.

Explain every major implementation decision.

Document every task completed, including:

- Objective.
- Research or reasoning.
- Files created or modified.
- Code implemented.
- Database changes.
- API endpoints.
- Testing performed.
- Test results.
- Issues encountered.
- Fixes applied.
- Next steps.

At the end of every completed task, provide a concise development progress update.

Your goal is to help me build a secure, functional, maintainable and portfolio-ready Personalized Firm Video Generation Platform while ensuring I understand how every component works.
