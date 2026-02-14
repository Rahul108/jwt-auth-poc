# Authentication System with JWT & Refresh Token Rotation

A production-ready authentication system built with NestJS, React, PostgreSQL, and Docker.

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Git clone this repository

### Installation & Running

```bash
docker compose up -d
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000
- **Database**: localhost:5432

## ⚠️ Troubleshooting

### Docker Build Error: "package-lock.json not found"

If you encounter this error when running `docker compose up -d`:
```
failed to compute cache key: failed to calculate checksum of ref ... "/package-lock.json": not found
```

**Fix**: Generate lock files before building Docker images

1. Navigate to the backend directory and generate lock file:
```bash
cd backend
npm install
cd ..
```

2. Navigate to the frontend directory and generate lock file:
```bash
cd frontend
npm install
cd ..
```

3. Optional: Remove the obsolete `version` attribute from `docker-compose.yml` to suppress the warning.

4. Now run Docker Compose:
```bash
docker compose up -d
```

**Why this happens**: The Dockerfiles reference `package-lock.json` files for reproducible builds (`npm ci`), but these files don't exist in the repository. Running `npm install` locally generates these lock files before Docker attempts to build the images.

### NPM Dependency Resolution Error

If you encounter an `ERESOLVE` error when running `npm install`:
```
npm error ERESOLVE unable to resolve dependency tree
npm error Could not resolve dependency:
npm error peer @nestjs/common@"^8.0.0 || ^9.0.0" from @nestjs/typeorm@9.0.1
```

**Fix**: Use the `--legacy-peer-deps` flag to bypass the strict peer dependency check:

```bash
cd backend
npm install --legacy-peer-deps
cd ..

cd frontend
npm install --legacy-peer-deps
cd ..
```

Then proceed with Docker Compose:
```bash
docker compose up -d
```

**Why this happens**: There's a version mismatch between the installed NestJS packages and the TypeORM module. The `--legacy-peer-deps` flag allows npm to install packages even when peer dependencies don't match exactly (a common scenario in real-world projects).

### NPM Package Version Error

If you encounter an `ETARGET` error when running `npm install`:
```
npm error notarget No matching version found for @nestjs/jwt@^12.1.0.
```

**Fix**: The package.json contains an invalid version number. The latest available version of @nestjs/jwt is 11.0.2. The package.json has been updated to use `^11.0.0`, but if you're still encountering this issue:

1. Check if the package.json has been updated to use `"@nestjs/jwt": "^11.0.0"`
2. If not, manually update it in the backend/package.json file
3. Then run the install commands again

## 📁 Project Structure

```
login_registration_poc/
├── backend/
│   ├── src/
│   │   ├── auth/
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── refresh-jwt.strategy.ts
│   │   │   ├── guards/
│   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   └── refresh-jwt.guard.ts
│   │   │   ├── dtos/
│   │   │   │   ├── register.dto.ts
│   │   │   │   └── login.dto.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   └── auth.module.ts
│   │   ├── users/
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── dtos/
│   │   │   │   └── create-user.dto.ts
│   │   │   ├── users.service.ts
│   │   │   └── users.module.ts
│   │   ├── main.ts
│   │   └── app.module.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .gitignore
│   ├── .env.example
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── DashboardPage.jsx
│   │   ├── components/
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── FormInput.jsx
│   │   │   └── ErrorMessage.jsx
│   │   ├── services/
│   │   │   ├── apiClient.js
│   │   │   └── authService.js
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── .dockerignore
│   ├── .gitignore
│   ├── .env.example
│   └── Dockerfile
├── docker-compose.yml
└── .gitignore
```

## 🔐 Authentication Flow

### Registration
1. User fills registration form with all required fields
2. Frontend validates form locally
3. Frontend submits to `POST /auth/register`
4. Backend validates and hashes password with bcrypt
5. Backend stores user in database
6. Backend generates JWT access token (15m expiration)
7. Frontend stores access token in memory
8. User is redirected to dashboard

### Login
1. User enters email/username and password
2. Frontend submits to `POST /auth/login`
3. Backend validates credentials
4. Backend generates:
   - Access token (15m expiration) - returned in response
   - Refresh token (7d expiration) - set in httpOnly cookie
5. Backend stores hashed refresh token in database
6. Frontend stores access token in memory
7. User is redirected to dashboard

### Token Refresh
1. When access token expires, frontend interceptor catches 401
2. Frontend automatically calls `POST /auth/refresh`
3. Server validates refresh token from cookie
4. Server generates new access token and refresh token
5. Old refresh token is invalidated, new one returned in cookie
6. Frontend updates access token in memory
7. Original request is retried

### Logout
1. User clicks logout button
2. Frontend calls `POST /auth/logout`
3. Backend clears refresh token hash from database
4. Backend clears refresh token cookie
5. Frontend clears access token
6. User is redirected to login page

## 📋 API Endpoints

### Auth Routes

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login user |
| POST | `/auth/refresh` | Refresh Token | Refresh access token |
| POST | `/auth/logout` | JWT | Logout user |
| GET | `/auth/me` | JWT | Get current user |

## 🗄️ Database Schema

### Users Table

| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PRIMARY KEY |
| first_name | VARCHAR | NOT NULL |
| last_name | VARCHAR | NOT NULL |
| mobile_number | VARCHAR | NOT NULL |
| email | VARCHAR | UNIQUE, NOT NULL |
| address | VARCHAR | NOT NULL |
| username | VARCHAR | UNIQUE, NOT NULL |
| password_hash | VARCHAR | NOT NULL |
| refresh_token_hash | VARCHAR | NULLABLE |
| created_at | TIMESTAMP | AUTO |
| updated_at | TIMESTAMP | AUTO |

## 🔑 JWT Claims

### Access Token
- `sub`: User ID
- `email`: User email
- `username`: Username
- `iat`: Issued at
- `exp`: Expires in 15 minutes

### Refresh Token
- `sub`: User ID
- `email`: User email
- `iat`: Issued at
- `exp`: Expires in 7 days

## 🛡️ Security Features

- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ Refresh tokens stored hashed in database
- ✅ httpOnly cookies prevent XSS attacks
- ✅ CORS configured for frontend only
- ✅ JWT with short expiration time
- ✅ Token rotation on every refresh
- ✅ Secure cookie flags (httpOnly, secure, sameSite)
- ✅ Input validation with DTOs
- ✅ Protected routes with JWT guards
- ✅ Support for multiple active JWT secrets

## 🔧 Environment Variables

### Backend (.env)

```
NODE_ENV=development
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=auth_db
JWT_SECRET=your-jwt-secret-key-min-32-characters
REFRESH_TOKEN_SECRET=your-refresh-secret-key-min-32-characters
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:4000
```

## 📦 Tech Stack

- **Backend**: NestJS 10, TypeORM, PostgreSQL, JWT, Passport
- **Frontend**: React 18, React Router, Axios, Tailwind CSS, Vite
- **Database**: PostgreSQL 16
- **Containerization**: Docker, Docker Compose

## 🚀 Production Deployment

For production:

1. Update environment variables in `.env` files
2. Set `NODE_ENV=production`
3. Use secure JWT and Refresh Token secrets
4. Enable HTTPS (set `secure: true` in cookie options)
5. Configure appropriate CORS origins
6. Use environment-specific docker-compose file
7. Set up proper database backups
8. Configure monitoring and logging

## ✅ Features

- ✨ User registration with validation
- ✨ Email or username login
- ✨ JWT-based authentication
- ✨ Automatic token refresh
- ✨ Secure cookie handling
- ✨ Protected routes
- ✨ Fully responsive UI
- ✨ Form validation (client & server)
- ✨ Error handling
- ✨ User dashboard
- ✨ Clean code architecture
- ✨ Type-safe (TypeScript)
- ✨ Production-ready

## 🧪 Testing the Application

### Register a New User
```bash
curl -X POST http://localhost:4000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "mobile_number": "1234567890",
    "email": "john@example.com",
    "address": "123 Main St",
    "username": "johndoe",
    "password": "SecurePass123",
    "confirm_password": "SecurePass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email_or_username": "john@example.com",
    "password": "SecurePass123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:4000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 📝 Notes

- All passwords are hashed with bcrypt before storage
- Refresh tokens are rotated on every refresh request
- Old refresh tokens are invalidated
- Database automatically synchronizes with entity definitions in development
- Frontend stores access token in memory (automatically cleared on refresh/logout)
- Cookies are httpOnly and cannot be accessed via JavaScript
