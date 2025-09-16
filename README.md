# AI Interviewer

A full-stack application with React frontend and NestJS backend.

## Project Structure

```
ai-interviewer/
├── frontend/          # React + Vite + TypeScript + ESLint + Prettier
├── backend/           # NestJS + TypeScript + PostgreSQL
└── package.json       # Root package.json for managing both projects
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL
- npm

## Setup Instructions

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Database Setup

1. Install PostgreSQL if not already installed
2. Create a database named `ai_interviewer`
3. Update database credentials in `backend/src/config/database.config.ts` if needed
4. Docker setup
```bash
docker run --name ai-interviewer-postgres \
  -e POSTGRES_DB=ai_interviewer \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres
```

### 3. Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=ai_interviewer

# Application Configuration
NODE_ENV=development
PORT=3001
```

### 4. Run the Application

#### Development Mode (Both Frontend and Backend)
```bash
npm run dev
```

#### Frontend Only
```bash
npm run dev:frontend
```

#### Backend Only
```bash
npm run dev:backend
```

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both frontend and backend
- `npm run lint` - Lint both frontend and backend
- `npm run format` - Format code in both frontend and backend
- `npm run install:all` - Install dependencies for all projects

### Frontend (React + Vite)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Backend (NestJS)
- `npm run start` - Start production server
- `npm run start:dev` - Start development server with hot reload
- `npm run start:debug` - Start in debug mode
- `npm run build` - Build the application
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## API Endpoints

The backend provides the following endpoints:

- `GET /` - Health check
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `POST /users` - Create a new user

## Technologies Used

### Frontend
- React 19
- TypeScript
- Vite
- ESLint
- Prettier

### Backend
- NestJS
- TypeScript
- TypeORM
- PostgreSQL
- ESLint
- Prettier

## Development

The application is configured with:
- Hot reload for both frontend and backend
- CORS enabled for frontend-backend communication
- TypeScript strict mode
- ESLint and Prettier for code quality
- Database synchronization in development mode
