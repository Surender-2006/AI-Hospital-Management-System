# AuraGuard Backend

Node.js/Express backend server for the AuraGuard Smart Hospital Control Tower application.

## Features

- **Hospital Management**: CRUD operations for hospitals
- **Doctor Management**: Track doctor availability, status, and performance
- **Bed Management**: Monitor bed occupancy across different types (ICU, General, Emergency, Oxygen)
- **Triage System**: AI-powered patient risk assessment and emergency triage
- **Operational Logging**: Track all hospital operations and events
- **Real-time Statistics**: Hospital load level, wait times, and staff metrics

## Prerequisites

- Node.js 16.x or higher
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

### 4. Build for Production

```bash
npm run build
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Hospitals
- `GET /api/hospitals` - Get all hospitals
- `GET /api/hospitals/:id` - Get hospital by ID
- `POST /api/hospitals` - Create new hospital
- `PUT /api/hospitals/:id` - Update hospital
- `DELETE /api/hospitals/:id` - Delete hospital
- `GET /api/hospitals/:id/stats` - Get hospital statistics
- `PUT /api/hospitals/:id/stats` - Update hospital statistics

### Doctors
- `GET /api/hospitals/:hospitalId/doctors` - Get all doctors
- `GET /api/hospitals/:hospitalId/doctors/:id` - Get doctor by ID
- `POST /api/hospitals/:hospitalId/doctors` - Create doctor
- `PUT /api/hospitals/:hospitalId/doctors/:id` - Update doctor
- `DELETE /api/hospitals/:hospitalId/doctors/:id` - Delete doctor
- `PATCH /api/hospitals/:hospitalId/doctors/:id/status` - Update doctor status
- `GET /api/hospitals/:hospitalId/doctors/:hospitalId/available` - Get available doctors

### Beds
- `GET /api/hospitals/:hospitalId/beds` - Get hospital beds
- `GET /api/hospitals/:hospitalId/beds/availability` - Get bed availability
- `PUT /api/hospitals/:hospitalId/beds/:bedType` - Update bed occupancy

### Triage
- `POST /api/triage` - Process patient triage assessment

**Request body example:**
```json
{
  "symptoms": ["chest pain", "difficulty breathing"],
  "vitals": {
    "temperature": 98.6,
    "heartRate": 85,
    "bloodPressure": "120/80"
  },
  "medicalHistory": ["hypertension", "diabetes"]
}
```

### Logs
- `GET /api/logs` - Get operational logs
- `GET /api/logs/type/:type` - Get logs by type (INFO, ALERT, SUCCESS, CRITICAL)
- `DELETE /api/logs` - Clear all logs

## Database

The backend uses an in-memory database that's seeded with sample data on startup. Data persists during the server session.

### Models

#### Hospital
```typescript
{
  id: string
  name: string
  location: Location
  rating?: number
  phone?: string
  type?: string
  stats?: HospitalStats
  beds?: BedStats[]
  doctors?: Doctor[]
}
```

#### Doctor
```typescript
{
  id: string
  name: string
  specialty: string
  status: 'Available' | 'In Surgery' | 'On Break' | 'Emergency'
  workload: number (0-100)
  performanceScore: number (0-10)
  assignedPatients: number
}
```

#### BedStats
```typescript
{
  type: 'ICU' | 'Oxygen' | 'General' | 'Emergency'
  total: number
  occupied: number
}
```

## Example Usage

### Create a Hospital

```bash
curl -X POST http://localhost:5000/api/hospitals \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Valley Medical Center",
    "location": {
      "city": "San Diego",
      "state": "CA",
      "country": "USA",
      "address": "123 Health St"
    },
    "phone": "(619) 555-0100",
    "type": "General"
  }'
```

### Add a Doctor

```bash
curl -X POST http://localhost:5000/api/hospitals/{hospitalId}/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Lisa Brown",
    "specialty": "Surgery",
    "status": "Available",
    "workload": 45,
    "performanceScore": 9.2,
    "assignedPatients": 3
  }'
```

### Process Triage

```bash
curl -X POST http://localhost:5000/api/triage \
  -H "Content-Type: application/json" \
  -d '{
    "symptoms": ["fever", "cough"],
    "vitals": {
      "temperature": 102.5
    },
    "medicalHistory": []
  }'
```

## Integration with Frontend

The frontend should configure API calls to use the backend server URL:

```typescript
// src/services/hospitalService.ts
const API_BASE_URL = 'http://localhost:5000/api';

export async function searchHospitals(query: string) {
  const response = await fetch(`${API_BASE_URL}/hospitals`);
  return response.json();
}
```

## Architecture

```
backend/
├── src/
│   ├── controllers/        # Business logic handlers
│   ├── routes/            # API route definitions
│   ├── services/          # Database and external services
│   ├── models/            # TypeScript type definitions
│   ├── middleware/        # Express middleware
│   ├── utils/             # Utility functions
│   ├── scripts/           # Setup and seeding scripts
│   └── index.ts           # Application entry point
├── dist/                  # Compiled JavaScript
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Development Notes

- The database is in-memory and resets on server restart
- For production, consider integrating a persistent database (MongoDB, PostgreSQL)
- CORS is configured to allow requests from the frontend URL
- Error handling middleware manages all exceptions
- Request logging tracks all API calls

## Future Enhancements

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Authentication & Authorization
- [ ] Real-time updates with WebSocket
- [ ] Advanced triage with ML models
- [ ] Appointment scheduling
- [ ] Patient management system
- [ ] Integration with hospital EHR systems
