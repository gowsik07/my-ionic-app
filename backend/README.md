# Backend - Mount Zion Connect

Node.js/Express-based backend API for attendance management system.

## Folder Structure

- **src/routes/** - API route definitions
- **src/controllers/** - Request handlers/business logic
- **src/services/** - Database and external service calls
- **src/middleware/** - Express middleware
- **src/models/** - Database models
- **src/utils/** - Utility functions
- **src/config/** - Configuration files (database, auth, etc.)

## Installation

```bash
cd backend
npm install
```

## Environment Setup

Create a `.env` file in the backend root:

```env
PORT=5000
DB_HOST=localhost
DB_USER=sa
DB_PASSWORD=YourPassword
DB_NAME=mountzion_connect
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
npm start
```

## API Documentation

All API routes start with `/api/`

- Authentication: `/api/auth`
- Attendance: `/api/attendance`
- Users: `/api/users`
- Analytics: `/api/analytics`
