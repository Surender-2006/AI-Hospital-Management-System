# AuraGuard Backend - Quick Start

## Installation & Setup

### 1. Install dependencies in the backend folder:
```bash
cd backend
npm install
```

### 2. Configuration
The `.env` file is already configured for local development:
- PORT: 5000
- FRONTEND_URL: http://localhost:5173 (for CORS)

### 3. Run the backend server:
```bash
npm run dev
```

The server will start on **http://localhost:5000**

You should see:
```
✅ Database seeded with sample data
   - Created 3 hospitals
   - Created 6 doctors
🏥 AuraGuard Backend Server running on http://localhost:5000
```

## API Endpoints

### Health Check
- `GET http://localhost:5000/health`

### Main Endpoints
- **Hospitals**: `GET/POST/PUT/DELETE /api/hospitals`
- **Doctors**: `GET/POST/PUT/DELETE /api/hospitals/:hospitalId/doctors`
- **Beds**: `GET/PUT /api/hospitals/:hospitalId/beds`
- **Triage**: `POST /api/triage`
- **Logs**: `GET /api/logs`

## Testing the Backend

### Test Hospital Fetch
```bash
curl http://localhost:5000/api/hospitals
```

### Test Triage
```bash
curl -X POST http://localhost:5000/api/triage \
  -H "Content-Type: application/json" \
  -d '{"symptoms": ["chest pain"], "vitals": {}, "medicalHistory": []}'
```

## Frontend Integration

Update your frontend API calls to use:
```typescript
const API_BASE_URL = 'http://localhost:5000/api';
```

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Business logic
│   ├── routes/         # API routes
│   ├── services/       # Database operations
│   ├── models/         # TypeScript types
│   ├── middleware/     # Express middleware
│   ├── scripts/        # Database seeding
│   └── index.ts        # App entry point
├── .env                # Environment variables
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Notes

- The database is in-memory (data resets on server restart)
- Sample data is auto-seeded on startup
- CORS is enabled for localhost:5173 (Vite frontend)
- TypeScript is used throughout
