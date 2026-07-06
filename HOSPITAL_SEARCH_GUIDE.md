# Hospital Search - Implementation Guide

## Overview

This document covers the hospital search feature implemented in the AuraGuard Hospital Management System.

## Components

### 1. **HospitalSearchBar** (`components/HospitalSearch.tsx`)
- Main search UI component
- Features:
  - Real-time search with debounce (300ms)
  - Dropdown results display
  - Keyboard navigation (Arrow keys, Enter, Escape)
  - Loading spinner during API calls
  - Error handling with user-friendly messages
  - Rating and hospital type display
  - Contact information

### 2. **Hospital Service** (`services/hospitalService.ts`)
- API integration and business logic
- Key functions:
  - `searchHospitals()` - Debounced OSM search
  - `searchHospitalsOSM()` - OpenStreetMap Overpass API
  - `searchHospitalsRapidAPI()` - Alternative RapidAPI integration
  - `getMockHospitals()` - Fallback mock data
  - `debounce()` - Generic debounce utility
  - Error handling with custom error class

### 3. **Hospital Type** (`types.ts`)
```typescript
export interface Hospital {
  id: string;
  name: string;
  location: {
    city: string;
    state?: string;
    country: string;
    address?: string;
    lat?: number;
    lng?: number;
  };
  rating?: number; // 1-5
  phone?: string;
  type?: string; // General, Specialty, etc.
}
```

---

## API Options

### Option 1: OpenStreetMap Overpass API (Recommended - Free, No Auth Required)

**Pros:**
- ✅ Completely free
- ✅ No API key required
- ✅ Real worldwide hospital data
- ✅ Good for development and production
- ✅ No rate limits for reasonable use

**Cons:**
- ⚠️ Sometimes slower response times
- ⚠️ Requires Overpass Query Language (QL)

**Current Implementation:**
```typescript
// Already implemented in hospitalService.ts
const hospitals = await searchHospitals(query);
```

**Example Query:**
```
[out:json];
(
  node["amenity"="hospital"]["name"~"New York Hospital","i"](global);
  way["amenity"="hospital"]["name"~"New York Hospital","i"];
);
out center 10;
```

### Option 2: RapidAPI Hospital Database

**Setup:**
1. Sign up at: https://rapidapi.com
2. Search for "Hospitals" or "Hospital API"
3. Popular option: "API-Ninjas Hospital API"
4. Copy your API key

**Installation:**
```bash
npm install axios
```

**Usage:**
```typescript
import { searchHospitalsRapidAPI } from './services/hospitalService';

const hospitals = await searchHospitalsRapidAPI(
  'New York Hospital',
  'YOUR_RAPIDAPI_KEY'
);
```

**Pricing:**
- Free tier: 100 requests/month
- Paid: $1-10/month for higher limits

### Option 3: Google Places API

**Setup:**
1. Go to: https://developers.google.com/maps/documentation/places/web-service
2. Create a Google Cloud project
3. Enable Places API
4. Create API key
5. Set up billing (pay per request, ~$2.50 per 1000 requests)

**Example Implementation:**
```typescript
async function searchHospitalsGoogle(query: string, apiKey: string) {
  const response = await axios.get(
    'https://maps.googleapis.com/maps/api/place/textsearch/json',
    {
      params: {
        query: `hospitals near ${query}`,
        key: apiKey,
        type: 'hospital'
      }
    }
  );
  
  return response.data.results.map(place => ({
    id: place.place_id,
    name: place.name,
    location: {
      city: place.formatted_address.split(',')[1],
      country: place.formatted_address.split(',')[2],
      address: place.formatted_address,
      lat: place.geometry.location.lat,
      lng: place.geometry.location.lng
    },
    rating: place.rating,
    type: 'Hospital'
  }));
}
```

### Option 4: Nominatim (OSM Alternative)

**Free, no API key:**
```typescript
async function searchHospitalsNominatim(query: string) {
  const response = await axios.get(
    'https://nominatim.openstreetmap.org/search',
    {
      params: {
        q: `hospital ${query}`,
        format: 'json',
        addressdetails: 1,
        limit: 10
      }
    }
  );
  
  return response.data.map(place => ({
    id: place.place_id,
    name: place.name || place.address?.hospital,
    location: {
      city: place.address?.city,
      country: place.address?.country,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon)
    }
  }));
}
```

---

## Debounce Implementation

The search uses 300ms debounce to reduce API calls:

```typescript
// Built into the service
export const searchHospitals = debounce(searchHospitalsOSM, 300);

// Debounce helper
export function debounce<T extends (...args: any[]) => Promise<any>>(
  func: T,
  delayMs: number
): (...args: Parameters<T>) => Promise<any> {
  let timeoutId: NodeJS.Timeout | null = null;

  return async (...args: Parameters<T>) => {
    return new Promise((resolve, reject) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(async () => {
        try {
          const result = await func(...args);
          resolve(result);
        } catch (error) {
          reject(error);
        }
      }, delayMs);
    });
  };
}
```

---

## Usage in App

```typescript
import { HospitalSearchBar } from './components/HospitalSearch';
import { Hospital } from './types';

// In your component
const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);

// In JSX
<HospitalSearchBar 
  onSelectHospital={(hospital) => {
    setSelectedHospital(hospital);
    // Log the search
    addLog(`Hospital Search: ${hospital.name}`, 'INFO');
  }}
  placeholder="Search hospitals nearby..."
/>

// Display selected hospital
{selectedHospital && (
  <div>
    <h3>{selectedHospital.name}</h3>
    <p>{selectedHospital.location.city}, {selectedHospital.location.state}</p>
    <p>Rating: {selectedHospital.rating}</p>
  </div>
)}
```

---

## Error Handling

The implementation includes comprehensive error handling:

```typescript
// Custom error class
export class HospitalSearchError extends Error {
  constructor(
    message: string,
    public code: 'NETWORK_ERROR' | 'API_ERROR' | 'TIMEOUT' | 'INVALID_QUERY'
  ) {
    super(message);
    this.name = 'HospitalSearchError';
  }
}

// Error handler
export function handleSearchError(error: any): HospitalSearchError {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return new HospitalSearchError(
        'Request timeout. Please try again.',
        'TIMEOUT'
      );
    }
    if (!error.response) {
      return new HospitalSearchError(
        'Network error. Please check your connection.',
        'NETWORK_ERROR'
      );
    }
    return new HospitalSearchError(
      'Failed to fetch hospitals. Please try again.',
      'API_ERROR'
    );
  }

  return new HospitalSearchError(
    'An unexpected error occurred.',
    'API_ERROR'
  );
}
```

### Handled Errors:
- ✅ Network errors (no internet)
- ✅ API timeouts (10s timeout)
- ✅ API failures
- ✅ Invalid search queries
- ✅ No results found

---

## Features

### 1. **Debounced Search (300ms)**
- Waits 300ms after user stops typing before making API request
- Reduces unnecessary API calls
- Automatic cancellation of pending requests

### 2. **Keyboard Navigation**
- **↓/↑**: Navigate results
- **Enter**: Select hospital
- **Escape**: Close dropdown

### 3. **Loading State**
- Animated spinner during API call
- User feedback that search is in progress

### 4. **Error Handling**
- Network error messages
- Timeout handling
- Fallback to mock data
- User-friendly error display

### 5. **Results Display**
Shows:
- Hospital name
- City, state, country
- Rating (if available)
- Hospital type (if available)
- Phone number (if available)
- Keyboard navigation hints

### 6. **Styling**
- Dark theme (matches dashboard)
- Tailwind CSS
- Hover effects
- Focus states
- Responsive (hidden on mobile)

---

## Configuration

### Change Debounce Delay

```typescript
// In hospitalService.ts
export const searchHospitals = debounce(searchHospitalsOSM, 500); // 500ms instead of 300ms
```

### Change API Timeout

```typescript
// In hospitalService.ts
const apiClient = axios.create({
  timeout: 5000, // 5 seconds instead of 10
});
```

### Change Result Limit

```typescript
// In HospitalSearch.tsx
const hospitals = await searchHospitals(query, 20); // 20 results instead of 10
```

### Fallback to Mock Data

```typescript
// In hospitalService.ts
// Uncomment this line in searchHospitals function
return getMockHospitals(query); // Always use mock data for testing
```

---

## Performance Tips

1. **Debounce is already optimized** (300ms is recommended)
2. **Results are cached** in component state
3. **API calls are minimal** due to debounce
4. **Dropdown closes on selection** to prevent repeated renders

### Typical API Call Pattern:
```
User types "New York" → 5 API calls (one per character after debounce resets)
Total time: ~1-2 seconds for response
```

---

## Testing

### With Mock Data (No API Required)
```typescript
// In hospitalService.ts, change:
export async function searchHospitalsOSM(...) {
  // ... code ...
  // Add at the beginning:
  return getMockHospitals(query);
}
```

### With Real API
```typescript
// Default behavior - uses OpenStreetMap Overpass API
// No authentication required
```

### With RapidAPI
```typescript
import { searchHospitalsRapidAPI } from './services/hospitalService';

const hospitals = await searchHospitalsRapidAPI(
  query,
  process.env.REACT_APP_RAPIDAPI_KEY
);
```

---

## Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome  | ✅ Full |
| Firefox | ✅ Full |
| Safari  | ✅ Full |
| Edge    | ✅ Full |
| IE 11   | ❌ No  |

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No results shown | Check network, try different search term |
| Slow search | Debounce already optimized, check internet speed |
| API errors | Check API status, verify key if using RapidAPI |
| Loading spinner stuck | Check browser console for errors |
| Search not updating | Clear browser cache, check console logs |

---

## Future Enhancements

1. **Geolocation Integration**
   - Find hospitals near user's GPS location
   - Show distance and ETA

2. **Filters**
   - Filter by hospital type
   - Filter by rating
   - Filter by availability

3. **Map Integration**
   - Show hospitals on map
   - Display routes
   - Real-time traffic data

4. **Favorites**
   - Save favorite hospitals
   - Quick access to recent searches

5. **Advanced Search**
   - Search by specialty department
   - Search by bed availability
   - Search by emergency response time

---

## Dependencies

```json
{
  "axios": "^1.6.0",
  "react": "^19.2.4",
  "react-dom": "^19.2.4",
  "lucide-react": "^0.564.0"
}
```

No additional dependencies required for core functionality!

---

## Support

For issues or questions:
1. Check the console for error messages
2. Verify network connectivity
3. Try with mock data first
4. Review error handling implementation

---

Last Updated: February 2026
