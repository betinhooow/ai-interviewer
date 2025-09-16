# AI Interviewer Frontend

A React frontend application for the AI Interviewer system with authentication and interview management.

## Features

- **Authentication System**
  - User registration and login
  - JWT token-based authentication
  - Protected routes
  - Automatic token refresh

- **Modern UI**
  - Styled Components for styling
  - Responsive design
  - Beautiful gradient backgrounds
  - Loading states and error handling

- **Interview Dashboard**
  - Welcome page for authenticated users
  - Feature overview cards
  - User profile management
  - Logout functionality

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Styled Components** - CSS-in-JS styling
- **Axios** - HTTP client
- **React Router** - Client-side routing
- **ESLint & Prettier** - Code quality

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- Backend API running on port 3001

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Lint & Format

```bash
npm run lint
npm run format
```

## Project Structure

```
src/
├── api/                 # API configuration and services
│   ├── axios.ts        # Axios configuration
│   └── auth.ts         # Authentication API calls
├── components/          # React components
│   ├── Login.tsx       # Login form
│   ├── Register.tsx    # Registration form
│   ├── InterviewDashboard.tsx  # Main dashboard
│   └── ProtectedRoute.tsx      # Route protection
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── styles/            # Styling
│   ├── GlobalStyles.ts # Global CSS
│   ├── theme.ts       # Theme configuration
│   └── styled.d.ts    # TypeScript declarations
└── App.tsx            # Main application component
```

## API Integration

The frontend communicates with the backend API at `http://localhost:3001`:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile
- `GET /users` - Get all users (protected)

## Authentication Flow

1. User visits the application
2. If not authenticated, redirected to login page
3. User can register or login
4. Upon successful authentication, redirected to interview dashboard
5. JWT token stored in localStorage
6. Token automatically included in API requests
7. On token expiration, user redirected to login

## Environment Variables

The API base URL is configured in `src/api/axios.ts`. To change it:

```typescript
const API_BASE_URL = 'your-api-url';
```