
# CloudBox – Cloud Storage & Media Management Platform

CloudBox is a full-stack cloud storage and media management platform that allows users to upload, organize, store, manage, and deliver files through a centralized dashboard.

It provides bucket-based storage, file and folder management, media processing, image transformations, API key management, usage tracking, and background processing.

The application uses a React frontend and an Express.js backend, with MongoDB for persistent data storage and Redis with BullMQ for asynchronous processing. It supports configurable file storage providers and uses Docker and Nginx for containerized deployment.

---

## Table of Contents

1. Project Overview
2. Key Features
3. Technology Stack
4. System Architecture
5. Application Modules
6. Authentication and Authorization
7. File Storage and Management
8. Media Processing
9. Background Job Processing
10. API and Developer Features
11. Usage and Subscription Management
12. Security
13. Project Structure
14. Environment Variables
15. Local Installation
16. Running the Application
17. Docker Setup
18. Deployment Architecture
19. Application Workflow
20. Future Improvements

---

## 1. Project Overview

CloudBox provides a centralized platform for managing digital files and media.

Users can create storage buckets, upload files, organize files into folders, control file visibility, and access their stored content.

The platform also provides image transformation capabilities and asynchronous processing for resource-intensive media operations.

### Main Objectives

- Provide centralized cloud file storage.
- Organize files using buckets and folders.
- Support file uploads and downloads.
- Process and transform images.
- Provide secure user authentication.
- Track storage and bandwidth consumption.
- Provide developer access through API keys.
- Support background processing using Redis and BullMQ.
- Provide an administrative interface for managing the platform.

---

## 2. Key Features

### Authentication and User Management

- User registration and login.
- Email OTP verification.
- Secure password hashing.
- JWT-based authentication.
- Access and refresh token management.
- HTTP-only authentication cookies.
- Password reset functionality.
- User profile management.
- Protected routes.

### Role-Based Access Control

CloudBox supports separate roles:

- **ADMIN:** Administrative access to platform management and analytics.
- **DEVELOPER:** Access to user-facing storage and developer functionality.

Authorization middleware protects restricted backend routes.

### Bucket Management

- Create storage buckets.
- View available buckets.
- Update bucket information.
- Delete buckets.
- Track storage consumption.
- Track file counts.
- Manage bucket-level storage.

### File Management

- Upload files.
- View uploaded files.
- Download files.
- Delete files.
- Rename and organize files.
- Update file visibility.
- Manage file access.
- Track file metadata.
- Support upload sessions.

### Folder Management

- Create folders.
- Organize files into folders.
- View folder contents.
- Update folder information.
- Delete folders.

### Media Management

- View uploaded media.
- Manage image files.
- Access media information.
- Apply image transformations.
- Process media using background jobs.

### Image Transformations

CloudBox uses Sharp for image processing.

Supported processing capabilities include:

- Image resizing.
- Image format conversion.
- Image optimization.
- Image transformation operations.

### Background Processing

- Redis integration.
- BullMQ job queues.
- Asynchronous processing.
- Background image-processing jobs.
- Processing status management.

### API Key Management

- Generate API keys.
- Manage developer API access.
- Secure API key storage using hashing.
- Authenticate supported API requests using API keys.

### Usage Management

CloudBox tracks:

- Storage consumption.
- Bandwidth consumption.
- Total uploads.
- Total downloads.
- Total transformations.
- Bucket count.
- File count.

The application also provides storage and bandwidth limits.

### Subscription Management

- Free subscription plan.
- Subscription information.
- Storage and bandwidth limits.
- Usage-based information.

Payment gateway integration is not included in the current project scope.

### Activity and Audit Logs

- Track user activities.
- Record important platform operations.
- Maintain activity and audit information.

### Admin Dashboard

- Administrative dashboard.
- User management.
- Platform analytics.
- Usage and quota information.
- Administrative access controls.

---

## 3. Technology Stack

### Frontend

| Technology      | Purpose             |
| --------------- | ------------------- |
| React 19        | User interface      |
| Vite 8          | Frontend build tool |
| JavaScript      | Application logic   |
| Tailwind CSS 4  | Styling             |
| React Router    | Client-side routing |
| Redux Toolkit   | State management    |
| Axios           | HTTP requests       |
| Lucide React    | Icons               |
| React Hot Toast | Notifications       |

### Backend

| Technology            | Purpose                          |
| --------------------- | -------------------------------- |
| Node.js               | JavaScript runtime               |
| Express.js 5          | Backend framework                |
| JavaScript ES Modules | Module system                    |
| MongoDB Atlas         | Database                         |
| Mongoose              | Database modeling                |
| Multer                | File upload handling             |
| Sharp                 | Image processing                 |
| FFmpeg / FFprobe      | Media processing utilities       |
| Redis                 | Caching and queue infrastructure |
| BullMQ                | Background job processing        |
| Zod                   | Request validation               |

### Authentication and Security

| Technology                | Purpose                            |
| ------------------------- | ---------------------------------- |
| JWT                       | Token-based authentication         |
| bcrypt                    | Password hashing                   |
| HTTP-only Cookies         | Secure cookie-based authentication |
| Helmet                    | HTTP security headers              |
| CORS                      | Cross-origin access control        |
| Express Rate Limit        | Request rate limiting              |
| Role-Based Access Control | Authorization                      |

### Storage and Infrastructure

| Technology    | Purpose                               |
| ------------- | ------------------------------------- |
| Local Storage | Local file storage option             |
| MinIO         | S3-compatible object storage option   |
| AWS S3        | Cloud object storage option           |
| CloudFront    | Content delivery option               |
| Docker        | Containerization                      |
| Nginx         | Frontend web server and reverse proxy |
| GitHub        | Source code management                |

### External Services

- MongoDB Atlas
- Redis Cloud
- Resend for email delivery
- AWS S3 when configured as the storage provider

---

## 4. System Architecture

CloudBox follows a frontend-backend architecture.

```text
                  USER
                   |
                   v
          REACT FRONTEND
             (Vite)
                   |
                   | HTTP / API Requests
                   v
            EXPRESS SERVER
                   |
          +--------+--------+
          |        |        |
          v        v        v
       MongoDB   Redis   File Storage
       Atlas     Cloud   (Configured
                          Provider)
                   |
                   v
               BullMQ
              Job Queue
                   |
                   v
            Background Worker
                   |
                   v
             Sharp / Media
               Processing
```

### Frontend Layer

The frontend provides the user interface for authentication, dashboards, storage management, media operations, and administration.

### Backend Layer

The Express.js server handles:

- API requests.
- Authentication.
- Authorization.
- Input validation.
- File operations.
- Database operations.
- Storage operations.
- Usage tracking.
- Background job creation.

### Database Layer

MongoDB stores application data, including user information, buckets, files, folders, usage records, API keys, and activity information.

### Storage Layer

The configured storage provider stores uploaded files and processed media.

### Processing Layer

Redis and BullMQ manage asynchronous jobs so that media-processing operations can run outside the main request-response cycle.

---

## 5. Application Modules

| Module          | Responsibility                                            |
| --------------- | --------------------------------------------------------- |
| Authentication  | Registration, login, verification and password management |
| Dashboard       | Overview of storage and account information               |
| Buckets         | Storage bucket management                                 |
| Files           | File upload, download and management                      |
| Folders         | File organization                                         |
| Media           | Media management                                          |
| Transformations | Image processing                                          |
| Processing      | Background processing jobs                                |
| Developer       | API key management                                        |
| Usage           | Storage, bandwidth and activity statistics                |
| Subscriptions   | Subscription and quota information                        |
| Activity        | User activity and audit records                           |
| Admin           | Administrative management                                 |

---

## 6. Authentication and Authorization

CloudBox uses JWT-based authentication with HTTP-only cookies.

### Authentication Workflow

1. A user registers an account.
2. Email verification is performed using an OTP.
3. The user logs in with valid credentials.
4. The backend authenticates the user.
5. Authentication tokens are managed through secure cookies.
6. Protected endpoints verify the user's authentication.
7. Authorization middleware checks the user's role and permissions.

### Security Mechanisms

- Password hashing with bcrypt.
- JWT authentication.
- Refresh token management.
- HTTP-only cookies.
- Protected API endpoints.
- Role-based authorization.
- Rate limiting.

---

## 7. File Storage and Management

CloudBox uses a bucket-based storage organization system.

### Storage Workflow

1. The user creates a bucket.
2. The user uploads a file.
3. The backend validates the upload.
4. The configured storage provider stores the file.
5. File metadata is saved in MongoDB.
6. The frontend displays the uploaded file.
7. The user can manage, download, or delete the file.

### File Metadata

File records can contain information such as:

- Original filename.
- MIME type.
- File size.
- Bucket information.
- Folder information.
- Storage location.
- Visibility information.
- Ownership information.

### File Visibility

Files can have visibility settings that control how they are accessed.

The backend enforces the relevant access rules before serving protected file operations.

---

## 8. Media Processing

CloudBox integrates Sharp for image processing.

Image-processing operations can include:

- Resizing images.
- Converting image formats.
- Optimizing images.
- Applying supported transformations.

FFmpeg and FFprobe are included for media-processing utilities.

The processing system separates longer-running operations from normal API requests.

---

## 9. Background Job Processing

CloudBox uses Redis and BullMQ for background job processing.

### Processing Workflow

```text
User Requests Processing
          |
          v
    Express Backend
          |
          v
     Create Job
          |
          v
      Redis Queue
          |
          v
    BullMQ Worker
          |
          v
   Process Media File
          |
          v
   Update Job Status
          |
          v
   Return Result to User
```

### Benefits

- Handles asynchronous operations.
- Reduces long-running API requests.
- Separates processing from request handling.
- Uses Redis-backed job queues.
- Allows processing status to be tracked.

---

## 10. API and Developer Features

CloudBox provides backend API functionality for its frontend and developer operations.

### Main API Areas

| API Area        | Functionality                               |
| --------------- | ------------------------------------------- |
| Authentication  | Registration, login and user authentication |
| Users           | Profile and account management              |
| Buckets         | Bucket operations                           |
| Files           | Upload, download and file management        |
| Folders         | Folder management                           |
| Media           | Media operations                            |
| Transformations | Image transformation                        |
| Processing      | Background processing                       |
| API Keys        | Developer authentication                    |
| Usage           | Storage and bandwidth information           |
| Subscriptions   | Plan and quota information                  |
| Activity        | Activity records                            |
| Admin           | Administrative operations                   |

The exact endpoints and request formats are defined by the backend route implementations.

---

## 11. Usage and Subscription Management

CloudBox tracks resource consumption for individual users.

### Storage Usage

Storage usage is calculated from the storage information maintained for the user's buckets.

### Bandwidth Usage

Bandwidth usage tracks the amount of data delivered.

### Usage Statistics

The platform tracks:

- Number of buckets.
- Number of files.
- Total uploads.
- Total downloads.
- Total transformations.
- Storage used.
- Bandwidth used.

### Default Limits

The current usage model defines:

| Resource  | Default Limit |
| --------- | ------------: |
| Storage   |          1 GB |
| Bandwidth |         10 GB |

These values are configured in the backend usage model.

---

## 12. Security

Security is an important part of CloudBox.

Implemented security mechanisms include:

- Password hashing.
- JWT-based authentication.
- HTTP-only cookies.
- Refresh token management.
- Role-based access control.
- API key hashing.
- Helmet security headers.
- CORS configuration.
- Rate limiting.
- Request validation.
- File upload validation.
- Access control for protected resources.

Sensitive configuration values are maintained in environment variables rather than committed to source control.

---

## 13. Project Structure

The project is divided into two main applications.

```text
CloudBox/
|
|-- client/
|   |
|   |-- public/
|   |-- src/
|   |   |
|   |   |-- assets/
|   |   |-- components/
|   |   |-- features/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- store/
|   |   |
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |
|   |-- Dockerfile
|   |-- nginx.conf
|   |-- .dockerignore
|   |-- package.json
|   |
|
|-- server/
|   |
|   |-- src/
|   |   |
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- models/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- workers/
|   |
|   |-- storage-data/
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- package.json
|
|-- README.md
```

*This is a high-level representation of the project organization. Individual folders may contain additional files and modules.*

---

## 14. Environment Variables

CloudBox uses environment variables to configure the frontend and backend.

Create environment files based on the variables referenced in the application's configuration.

### Backend

Create a `.env` file inside the `server` directory.

Typical configuration categories include:

| Configuration             | Purpose                        |
| ------------------------- | ------------------------------ |
| MongoDB connection        | Database connection            |
| Redis connection          | Redis server connection        |
| PORT                      | Backend server port            |
| FRONTEND_URL              | Allowed frontend origin        |
| JWT secrets               | Authentication                 |
| Resend API key            | Email delivery                 |
| EMAIL_FROM                | Sender email address           |
| Storage provider settings | File storage configuration     |
| AWS credentials           | AWS S3 access, when configured |
| Storage bucket settings   | Object storage configuration   |

Example placeholders:

```env
PORT=5000

FRONTEND_URL=http://localhost:5173

MONGODB_URI=your_mongodb_connection_string

REDIS_URL=your_redis_connection_string

JWT_ACCESS_SECRET=your_access_secret

JWT_REFRESH_SECRET=your_refresh_secret

RESEND_API_KEY=your_resend_api_key

EMAIL_FROM=CloudBox <your_verified_sender_email>
```

**Important:** The variable names above are illustrative. Use the exact names expected by the current backend configuration and its `.env.example` file. Do not add unused variables.

### Frontend

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

Never expose backend secrets in frontend environment variables. Vite variables prefixed with `VITE_` are included in the client-side application.

---

## 15. Local Installation

### Prerequisites

Install the following:

- Node.js.
- npm.
- MongoDB Atlas account or MongoDB instance.
- Redis Cloud or a Redis instance.
- Git.

### Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Move into the project directory:

```bash
cd CloudBox
```

### Install Backend Dependencies

```bash
cd server
npm install
```

Configure the backend `.env` file.

### Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend `.env` file.

---

## 16. Running the Application

### Start Backend

From the `server` directory:

```bash
npm run dev
```

The backend should start on:

```text
http://localhost:5000
```

### Start Frontend

From the `client` directory:

```bash
npm run dev
```

The frontend development server should be available at:

```text
http://localhost:5173
```

### Production Build

Frontend:

```bash
npm run build
```

This generates the production build in the `dist` directory.

Backend:

```bash
npm start
```

Use the scripts defined in each application's `package.json`.

---

## 17. Docker Setup

CloudBox includes separate Docker configurations for the frontend and backend.

### Backend Dockerfile

The backend image uses Node.js 22.

Build the backend image:

```bash
cd server

docker build -t cloudbox-server .
```

Run the backend container:

```bash
docker run -d \
  --name cloudbox-server \
  -p 5000:5000 \
  --env-file .env \
  cloudbox-server
```

### Frontend Dockerfile

The frontend uses a multi-stage Docker build.

The first stage builds the React application using Node.js. The second stage serves the generated files through Nginx.

Build the frontend image:

```bash
cd client

docker build \
  --build-arg VITE_API_URL=http://localhost:5000/api \
  -t cloudbox-client .
```

Run the frontend container:

```bash
docker run -d \
  --name cloudbox-client \
  -p 8081:80 \
  cloudbox-client
```

Open:

```text
http://localhost:8081
```

### Docker Commands

View running containers:

```bash
docker ps
```

View all containers:

```bash
docker ps -a
```

View container logs:

```bash
docker logs cloudbox-server
```

Stop containers:

```bash
docker stop cloudbox-server cloudbox-client
```

Remove containers:

```bash
docker rm cloudbox-server cloudbox-client
```

---

## 18. Deployment Architecture

The planned deployment architecture separates the frontend, backend, database, and Redis infrastructure.

```text
                USERS
                  |
                  v
              VERCEL
           React Frontend
                  |
                  | API Requests
                  v
               RENDER
           Express Backend
                  |
         +--------+--------+
         |                 |
         v                 v
    MONGODB ATLAS       REDIS CLOUD
      Database          Job Queue
                            |
                            v
                       BullMQ Worker
                            |
                            v
                     Media Processing

                  |
                  v
              FILE STORAGE
          Configured Storage Provider
```

### Deployment Responsibilities

| Service                   | Responsibility                  |
| ------------------------- | ------------------------------- |
| Vercel                    | Frontend hosting                |
| Render                    | Backend hosting                 |
| MongoDB Atlas             | Database                        |
| Redis Cloud               | Queue and background processing |
| Configured object storage | File and media storage          |

### Deployment Considerations

- Configure production environment variables.
- Set the correct frontend URL in backend CORS settings.
- Configure secure production cookies.
- Use HTTPS for production communication.
- Configure MongoDB network access.
- Configure Redis connection settings.
- Configure the selected file storage provider.
- Ensure background workers run correctly.
- Configure persistent storage if the application uses local filesystem storage on an ephemeral hosting platform.

---

## 19. Application Workflow

### User Workflow

1. User opens CloudBox.
2. User registers an account.
3. User verifies their email.
4. User logs in.
5. User accesses the dashboard.
6. User creates a bucket.
7. User uploads files.
8. User organizes files using folders.
9. User manages file visibility.
10. User downloads or deletes files.
11. User processes images using available transformations.
12. User views usage statistics and activity information.

### Developer Workflow

1. Developer accesses the developer section.
2. Developer generates an API key.
3. Developer uses supported API functionality.
4. Backend validates API access.
5. Authorized operations are performed.
6. Relevant activity and usage information is tracked.

---

## 20. Future Improvements

Possible areas for future development include:

- Additional media transformation options.
- More storage provider integrations.
- Enhanced monitoring and observability.
- Expanded analytics.
- Improved infrastructure automation.
- Additional developer API capabilities.

These are possible future enhancements, not claims about currently implemented functionality.

---

## Conclusion

CloudBox demonstrates the development of a full-stack cloud storage and media management platform using modern JavaScript technologies.

The project brings together frontend development, backend API design, database management, authentication, file storage, media processing, background jobs, and containerization.

It demonstrates practical experience with React, Node.js, Express.js, MongoDB, Redis, BullMQ, Sharp, Docker, and Nginx.

**Project:** CloudBox
**Category:** Full-Stack Development / Cloud Storage
**Frontend:** React + Vite
**Backend:** Node.js + Express.js
**Database:** MongoDB
**Queue:** Redis + BullMQ
**Containerization:** Docker
