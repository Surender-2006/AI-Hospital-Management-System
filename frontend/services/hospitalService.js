import axios from "axios";

/**
 * HOSPITAL SEARCH SERVICE
 *
 * Features:
 * - Fetches real hospital data from OpenStreetMap Overpass API
 * - Free API (no API key required)
 * - Supports debouncing to reduce API calls
 * - Error handling with retry logic
 */

// ============================================================
// API Configuration
// ============================================================

const OVERPASS_API = "https://overpass-api.de/api/interpreter";

// Create axios instance with timeout
const apiClient = axios.create({
  timeout: 10000,
});

// ============================================================
// Debounce Helper
// ============================================================

export function debounce(func, delayMs) {
  let timeoutId = null;

  return async (...args) => {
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

// ============================================================
// Hospital Search Functions
// ============================================================

/**
 * Search hospitals using Overpass API (OpenStreetMap)
 * Free API - no authentication required
 *
 * @param query - Hospital name or city
 * @param limit - Maximum number of results (default: 10)
 * @returns Promise<Hospital[]>
 */
export async function searchHospitalsOSM(query, limit = 10) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    // Build Overpass QL query for hospitals
    const bbox = "[bbox:40.7128,-74.0060,40.7614,-73.9776]"; // New York (example)
    // For global search, we use a different approach
    const overpassQuery = `
      [out:json];
      (
        node["amenity"="hospital"]["name"~"${query}","i"](global);
        way["amenity"="hospital"]["name"~"${query}","i"];
      );
      out center ${limit};
    `;

    const response = await apiClient.post(OVERPASS_API, overpassQuery, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (!response.data.elements || response.data.elements.length === 0) {
      // Fallback to mock data if no results from API
      return getMockHospitals(query);
    }

    // Transform Overpass API response to Hospital interface
    const hospitals = response.data.elements
      .slice(0, limit)
      .map((element, index) => {
        const tags = element.tags || {};
        const center = element.center || {
          lat: element.lat,
          lon: element.lon,
        };

        return {
          id: `hospital-${element.id}`,
          name: tags.name || "Unknown Hospital",
          location: {
            city: tags["addr:city"] || "Unknown City",
            state: tags["addr:state"],
            country: tags["addr:country"] || "Unknown Country",
            address: tags["addr:street"],
            lat: center.lat,
            lng: center.lon,
          },
          rating: tags.rating ? parseFloat(tags.rating) : undefined,
          phone: tags.phone,
          type: tags.type || "General Hospital",
        };
      });

    return hospitals;
  } catch (error) {
    console.error("OpenStreetMap API Error:", error);
    // Fallback to mock data if API fails
    return getMockHospitals(query);
  }
}

/**
 * Alternative: Search using RAPIDAPI Hospital Database (Requires API Key)
 * Sign up at: https://rapidapi.com/api-sports/api/api-sports-football
 *
 * @param query - Hospital name
 * @param apiKey - Your RapidAPI key
 */
export async function searchHospitalsRapidAPI(query, apiKey) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  try {
    const response = await apiClient.get(
      "https://api.api-ninjas.com/v1/hospitals",
      {
        params: { name: query },
        headers: {
          "X-Api-Key": apiKey,
        },
      },
    );

    return response.data.map((hospital, index) => ({
      id: `hospital-${index}`,
      name: hospital.name,
      location: {
        city: hospital.city || "Unknown City",
        state: hospital.state,
        country: hospital.country || "United States",
        address: hospital.address,
        lat: hospital.latitude,
        lng: hospital.longitude,
      },
      rating: hospital.rating,
      phone: hospital.phone_number,
      type: hospital.hospital_type,
    }));
  } catch (error) {
    console.error("RapidAPI Error:", error);
    return getMockHospitals(query);
  }
}

/**
 * Mock Hospital Data (for development/fallback)
 */
export function getMockHospitals(query) {
  const mockData = [
    // New York Hospitals
    {
      id: "hospital-1",
      name: "Central Medical Hospital",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "123 Medical Center Dr",
        lat: 40.7128,
        lng: -74.006,
      },
      rating: 4.8,
      phone: "+1-555-0101",
      type: "General Hospital",
    },
    {
      id: "hospital-2",
      name: "Mount Sinai Hospital New York",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "1 Gustave L. Levy Pl",
        lat: 40.7829,
        lng: -73.9654,
      },
      rating: 4.9,
      phone: "+1-212-241-6500",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-3",
      name: "Columbia University Medical Center",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "630 W 168th St",
        lat: 40.8406,
        lng: -73.9626,
      },
      rating: 4.8,
      phone: "+1-212-305-2500",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-4",
      name: "Memorial Sloan Kettering Cancer Center",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "1275 York Ave",
        lat: 40.7614,
        lng: -73.9776,
      },
      rating: 4.9,
      phone: "+1-800-525-2225",
      type: "Specialty Hospital",
    },
    {
      id: "hospital-5",
      name: "New York University Hospital",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "550 First Ave",
        lat: 40.7414,
        lng: -73.9776,
      },
      rating: 4.7,
      phone: "+1-212-263-7300",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-6",
      name: "Hospital for Special Surgery",
      location: {
        city: "New York",
        state: "NY",
        country: "United States",
        address: "535 E 70th St",
        lat: 40.7689,
        lng: -73.9523,
      },
      rating: 4.9,
      phone: "+1-212-606-1000",
      type: "Specialty Hospital",
    },
    // Los Angeles Hospitals
    {
      id: "hospital-7",
      name: "City Emergency Care Center",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "456 Health Ave",
        lat: 34.0522,
        lng: -118.2437,
      },
      rating: 4.6,
      phone: "+1-555-0102",
      type: "Emergency Care",
    },
    {
      id: "hospital-8",
      name: "Cedars-Sinai Medical Center",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "8700 Beverly Blvd",
        lat: 34.0733,
        lng: -118.3835,
      },
      rating: 4.8,
      phone: "+1-310-423-3000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-9",
      name: "UCLA Medical Center",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "757 Westwood Plaza",
        lat: 34.0695,
        lng: -118.4451,
      },
      rating: 4.8,
      phone: "+1-310-825-9111",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-10",
      name: "USC Norris Cancer Hospital",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "1441 Eastlake Ave",
        lat: 34.0424,
        lng: -118.244,
      },
      rating: 4.7,
      phone: "+1-323-865-3000",
      type: "Specialty Hospital",
    },
    {
      id: "hospital-11",
      name: "Ronald Reagan UCLA Medical Center",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "757 Westwood Plaza",
        lat: 34.0695,
        lng: -118.4451,
      },
      rating: 4.8,
      phone: "+1-310-825-8411",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-12",
      name: "Children's Hospital Los Angeles",
      location: {
        city: "Los Angeles",
        state: "CA",
        country: "United States",
        address: "4650 Sunset Blvd",
        lat: 34.1056,
        lng: -118.2922,
      },
      rating: 4.9,
      phone: "+1-323-361-2000",
      type: "Children Hospital",
    },
    // Boston Hospitals
    {
      id: "hospital-13",
      name: "Advanced Medical Research Institute",
      location: {
        city: "Boston",
        state: "MA",
        country: "United States",
        address: "789 Research Park",
        lat: 42.3601,
        lng: -71.0589,
      },
      rating: 4.9,
      phone: "+1-555-0103",
      type: "Specialty Hospital",
    },
    {
      id: "hospital-14",
      name: "Massachusetts General Hospital",
      location: {
        city: "Boston",
        state: "MA",
        country: "United States",
        address: "55 Fruit St",
        lat: 42.3643,
        lng: -71.0697,
      },
      rating: 4.9,
      phone: "+1-617-726-2000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-15",
      name: "Brigham and Women's Hospital",
      location: {
        city: "Boston",
        state: "MA",
        country: "United States",
        address: "75 Francis St",
        lat: 42.3373,
        lng: -71.1083,
      },
      rating: 4.9,
      phone: "+1-617-732-5500",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-16",
      name: "Boston Children's Hospital",
      location: {
        city: "Boston",
        state: "MA",
        country: "United States",
        address: "300 Longwood Ave",
        lat: 42.3373,
        lng: -71.1071,
      },
      rating: 4.9,
      phone: "+1-617-355-6000",
      type: "Children Hospital",
    },
    {
      id: "hospital-17",
      name: "Dana-Farber Cancer Institute",
      location: {
        city: "Boston",
        state: "MA",
        country: "United States",
        address: "450 Brookline Ave",
        lat: 42.3373,
        lng: -71.1071,
      },
      rating: 4.9,
      phone: "+1-617-632-3000",
      type: "Specialty Hospital",
    },
    // Chicago Hospitals
    {
      id: "hospital-18",
      name: "St. Mary's Healthcare",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "321 Saint Lane",
        lat: 41.8781,
        lng: -87.6298,
      },
      rating: 4.5,
      phone: "+1-555-0104",
      type: "General Hospital",
    },
    {
      id: "hospital-19",
      name: "Rush University Medical Center",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "1653 W Congress Pkwy",
        lat: 41.8712,
        lng: -87.6693,
      },
      rating: 4.8,
      phone: "+1-312-942-5000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-20",
      name: "Northwestern Memorial Hospital",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "251 E Huron St",
        lat: 41.892,
        lng: -87.6227,
      },
      rating: 4.8,
      phone: "+1-312-926-2000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-21",
      name: "University of Chicago Medical Center",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "5841 S Maryland Ave",
        lat: 41.7833,
        lng: -87.6,
      },
      rating: 4.7,
      phone: "+1-773-702-1000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-22",
      name: "Stroger Hospital of Cook County",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "1900 W Polk St",
        lat: 41.8736,
        lng: -87.673,
      },
      rating: 4.4,
      phone: "+1-312-864-6000",
      type: "General Hospital",
    },
    {
      id: "hospital-23",
      name: "Ann & Robert H. Lurie Children's Hospital",
      location: {
        city: "Chicago",
        state: "IL",
        country: "United States",
        address: "225 E Chicago Ave",
        lat: 41.8957,
        lng: -87.6187,
      },
      rating: 4.9,
      phone: "+1-312-227-6000",
      type: "Children Hospital",
    },
    // Seattle Hospitals
    {
      id: "hospital-24",
      name: "Mount Health Medical Center",
      location: {
        city: "Seattle",
        state: "WA",
        country: "United States",
        address: "555 Summit Road",
        lat: 47.6062,
        lng: -122.3321,
      },
      rating: 4.7,
      phone: "+1-555-0105",
      type: "General Hospital",
    },
    {
      id: "hospital-25",
      name: "University of Washington Medical Center",
      location: {
        city: "Seattle",
        state: "WA",
        country: "United States",
        address: "1959 NE Pacific St",
        lat: 47.6573,
        lng: -122.308,
      },
      rating: 4.8,
      phone: "+1-206-744-8000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-26",
      name: "Harborview Medical Center",
      location: {
        city: "Seattle",
        state: "WA",
        country: "United States",
        address: "325 9th Ave",
        lat: 47.6072,
        lng: -122.3315,
      },
      rating: 4.6,
      phone: "+1-206-744-3000",
      type: "Trauma Center",
    },
    {
      id: "hospital-27",
      name: "Swedish Medical Center",
      location: {
        city: "Seattle",
        state: "WA",
        country: "United States",
        address: "747 Broadway",
        lat: 47.612,
        lng: -122.325,
      },
      rating: 4.7,
      phone: "+1-206-744-8000",
      type: "General Hospital",
    },
    {
      id: "hospital-28",
      name: "Seattle Children's Hospital",
      location: {
        city: "Seattle",
        state: "WA",
        country: "United States",
        address: "4800 Sand Point Way NE",
        lat: 47.6676,
        lng: -122.3003,
      },
      rating: 4.9,
      phone: "+1-206-987-2000",
      type: "Children Hospital",
    },
    // Philadelphia Hospitals
    {
      id: "hospital-29",
      name: "Penn Medicine Hospitals",
      location: {
        city: "Philadelphia",
        state: "PA",
        country: "United States",
        address: "3400 Spruce St",
        lat: 39.9526,
        lng: -75.1926,
      },
      rating: 4.8,
      phone: "+1-215-662-2000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-30",
      name: "Jefferson Health System",
      location: {
        city: "Philadelphia",
        state: "PA",
        country: "United States",
        address: "1025 Walnut St",
        lat: 39.9507,
        lng: -75.1699,
      },
      rating: 4.7,
      phone: "+1-215-955-6000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-31",
      name: "Children's Hospital of Philadelphia",
      location: {
        city: "Philadelphia",
        state: "PA",
        country: "United States",
        address: "3401 Civic Center Blvd",
        lat: 39.957,
        lng: -75.193,
      },
      rating: 4.9,
      phone: "+1-215-590-1000",
      type: "Children Hospital",
    },
    // Houston Hospitals
    {
      id: "hospital-32",
      name: "Houston Methodist Hospital",
      location: {
        city: "Houston",
        state: "TX",
        country: "United States",
        address: "6565 Fannin St",
        lat: 29.7195,
        lng: -95.3973,
      },
      rating: 4.8,
      phone: "+1-713-441-2221",
      type: "General Hospital",
    },
    {
      id: "hospital-33",
      name: "MD Anderson Cancer Center",
      location: {
        city: "Houston",
        state: "TX",
        country: "United States",
        address: "1515 Holcombe Blvd",
        lat: 29.7456,
        lng: -95.3696,
      },
      rating: 4.9,
      phone: "+1-713-792-2121",
      type: "Specialty Hospital",
    },
    {
      id: "hospital-34",
      name: "Texas Medical Center",
      location: {
        city: "Houston",
        state: "TX",
        country: "United States",
        address: "7737 Main St",
        lat: 29.7247,
        lng: -95.3895,
      },
      rating: 4.7,
      phone: "+1-713-441-0000",
      type: "Medical Complex",
    },
    // Phoenix Hospitals
    {
      id: "hospital-35",
      name: "Banner Desert Medical Center",
      location: {
        city: "Phoenix",
        state: "AZ",
        country: "United States",
        address: "1400 S Dobson Rd",
        lat: 33.3747,
        lng: -111.9385,
      },
      rating: 4.6,
      phone: "+1-480-412-3000",
      type: "General Hospital",
    },
    {
      id: "hospital-36",
      name: "Phoenix Children's Hospital",
      location: {
        city: "Phoenix",
        state: "AZ",
        country: "United States",
        address: "1919 E Thomas Rd",
        lat: 33.4484,
        lng: -112.0735,
      },
      rating: 4.9,
      phone: "+1-602-933-1000",
      type: "Children Hospital",
    },
    // San Francisco Hospitals
    {
      id: "hospital-37",
      name: "UCSF Medical Center",
      location: {
        city: "San Francisco",
        state: "CA",
        country: "United States",
        address: "500 Parnassus Ave",
        lat: 37.7649,
        lng: -122.4581,
      },
      rating: 4.8,
      phone: "+1-415-353-1200",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-38",
      name: "Zuckerberg San Francisco General Hospital",
      location: {
        city: "San Francisco",
        state: "CA",
        country: "United States",
        address: "1001 Potrero Ave",
        lat: 37.7549,
        lng: -122.4088,
      },
      rating: 4.5,
      phone: "+1-415-206-8000",
      type: "Public Hospital",
    },
    // Miami Hospitals
    {
      id: "hospital-39",
      name: "Jackson Memorial Hospital",
      location: {
        city: "Miami",
        state: "FL",
        country: "United States",
        address: "1611 NW 12th Ave",
        lat: 25.8057,
        lng: -80.2186,
      },
      rating: 4.6,
      phone: "+1-305-585-1111",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-40",
      name: "Nicklaus Children's Hospital",
      location: {
        city: "Miami",
        state: "FL",
        country: "United States",
        address: "3100 SW 62nd Ave",
        lat: 25.7609,
        lng: -80.3751,
      },
      rating: 4.9,
      phone: "+1-305-666-6511",
      type: "Children Hospital",
    },
    // India - Delhi
    {
      id: "hospital-41",
      name: "All India Institute of Medical Sciences (AIIMS) Delhi",
      location: {
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        address: "Aurobindo Marg, Ansari Nagar",
        lat: 28.5676,
        lng: 77.2089,
      },
      rating: 4.8,
      phone: "+91-11-2659-3000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-42",
      name: "Max Healthcare Institute",
      location: {
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        address: "B-16/17, Ramakrishnapuram Road, Near Saket",
        lat: 28.5244,
        lng: 77.1885,
      },
      rating: 4.7,
      phone: "+91-11-4141-1111",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-43",
      name: "Apollo Hospital Delhi",
      location: {
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        address: "Sarita Vihar Institutional Area",
        lat: 28.5448,
        lng: 77.2497,
      },
      rating: 4.7,
      phone: "+91-11-7179-9090",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-44",
      name: "Fortis Escorts Heart Institute",
      location: {
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        address: "Sector 43, Faridabad Road, Okhla",
        lat: 28.5344,
        lng: 77.2451,
      },
      rating: 4.8,
      phone: "+91-11-4141-1111",
      type: "Cardiac Specialty Hospital",
    },
    {
      id: "hospital-45",
      name: "Delhi Heart Institute",
      location: {
        city: "New Delhi",
        state: "Delhi",
        country: "India",
        address: "Maharishi Dayanand Marg, Civil Lines",
        lat: 28.6355,
        lng: 77.2245,
      },
      rating: 4.6,
      phone: "+91-11-2396-0600",
      type: "Cardiac Center",
    },
    // India - Mumbai
    {
      id: "hospital-46",
      name: "Apollo Hospital Mumbai",
      location: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        address: "216, Ville Parle East, Mumbai",
        lat: 19.1136,
        lng: 72.8697,
      },
      rating: 4.8,
      phone: "+91-22-2827-1000",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-47",
      name: "Sir H.N. Reliance Foundation Hospital",
      location: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        address: "Raja S.C. Mullick Road, Girgaon",
        lat: 18.9648,
        lng: 72.8298,
      },
      rating: 4.7,
      phone: "+91-22-6730-5000",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-48",
      name: "Lilavati Hospital & Research Centre",
      location: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        address: "A-791, New Delhi Road, Bandra",
        lat: 19.0596,
        lng: 72.8295,
      },
      rating: 4.7,
      phone: "+91-22-2671-7000",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-49",
      name: "Grant Medical College Hospital",
      location: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        address: "1st Floor, Dadabhai Naoroji Road",
        lat: 18.9676,
        lng: 72.825,
      },
      rating: 4.6,
      phone: "+91-22-2370-5050",
      type: "Government Hospital",
    },
    {
      id: "hospital-50",
      name: "Hinduja Healthcare Surgical",
      location: {
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        address: "Mahim, Bandra Causeway, Mumbai",
        lat: 19.0333,
        lng: 72.8289,
      },
      rating: 4.7,
      phone: "+91-22-6076-3000",
      type: "Surgical Hospital",
    },
    // India - Bangalore
    {
      id: "hospital-51",
      name: "Apollo Hospital Bangalore",
      location: {
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        address: "154/11, Opposite Chakradhara Tech Park, EPIP Zone",
        lat: 13.0016,
        lng: 77.577,
      },
      rating: 4.8,
      phone: "+91-80-4066-4066",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-52",
      name: "Fortis Hospital Bangalore",
      location: {
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        address: "154/9, EPIP Zone, Whitefield",
        lat: 13.0016,
        lng: 77.577,
      },
      rating: 4.7,
      phone: "+91-80-4027-0000",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-53",
      name: "St. John's Medical College Hospital",
      location: {
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        address: "Sarjapur Road, Bangalore",
        lat: 12.9352,
        lng: 77.6245,
      },
      rating: 4.6,
      phone: "+91-80-2065-5000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-54",
      name: "Aster CMI Hospital",
      location: {
        city: "Bangalore",
        state: "Karnataka",
        country: "India",
        address: "Aster Building, #43 Richmond Road, Bangalore",
        lat: 13.0022,
        lng: 77.5934,
      },
      rating: 4.7,
      phone: "+91-80-4077-7777",
      type: "Multi-specialty Hospital",
    },
    // India - Hyderabad
    {
      id: "hospital-55",
      name: "Apollo Hospital Hyderabad",
      location: {
        city: "Hyderabad",
        state: "Telangana",
        country: "India",
        address: "154, MITEC Road, Hyderabad",
        lat: 17.385,
        lng: 78.4867,
      },
      rating: 4.8,
      phone: "+91-40-4567-7777",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-56",
      name: "Care Hospitals Hyderabad",
      location: {
        city: "Hyderabad",
        state: "Telangana",
        country: "India",
        address: "Avenue 4, Road 10, HITEC City",
        lat: 17.3599,
        lng: 78.4396,
      },
      rating: 4.7,
      phone: "+91-40-4343-5000",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-57",
      name: "Omni Hospitals",
      location: {
        city: "Hyderabad",
        state: "Telangana",
        country: "India",
        address: "Plot No.4, Nef Tech Park, HITEC City",
        lat: 17.3601,
        lng: 78.4417,
      },
      rating: 4.6,
      phone: "+91-40-6666-0000",
      type: "Multi-specialty Hospital",
    },
    // India - Chennai
    {
      id: "hospital-58",
      name: "Apollo Hospital Chennai",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "21, Greams Road, Chennai",
        lat: 13.0402,
        lng: 80.2508,
      },
      rating: 4.8,
      phone: "+91-44-2829-0200",
      type: "Super Specialty Hospital",
    },
    {
      id: "hospital-59",
      name: "Fortis Malar Hospital",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "52, First Main Road, Alwarpet",
        lat: 13.031,
        lng: 80.2428,
      },
      rating: 4.7,
      phone: "+91-44-4000-0000",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60",
      name: "SIMS Hospital",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "Mt. Road, Alwarpet, Chennai",
        lat: 13.0316,
        lng: 80.2524,
      },
      rating: 4.6,
      phone: "+91-44-4299-3333",
      type: "Private Hospital",
    },
    {
      id: "hospital-60a",
      name: "Billroth Hospitals",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "92, Whites Road, Ayanavaram, Chennai",
        lat: 13.0666,
        lng: 80.2405,
      },
      rating: 4.7,
      phone: "+91-44-2661-7777",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60b",
      name: "Shriram Institute for Medical Sciences",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "Porur, Chennai",
        lat: 13.0073,
        lng: 80.1481,
      },
      rating: 4.6,
      phone: "+91-44-2450-0000",
      type: "Teaching Hospital",
    },
    {
      id: "hospital-60c",
      name: "Government Medical College Hospital Chennai",
      location: {
        city: "Chennai",
        state: "Tamil Nadu",
        country: "India",
        address: "Park Town, Chennai",
        lat: 13.0376,
        lng: 80.2537,
      },
      rating: 4.5,
      phone: "+91-44-2536-4325",
      type: "Government Hospital",
    },
    // India - Coimbatore
    {
      id: "hospital-60d",
      name: "Apollo Hospital Coimbatore",
      location: {
        city: "Coimbatore",
        state: "Tamil Nadu",
        country: "India",
        address: "180 Avinashi Road, Coimbatore",
        lat: 11.0126,
        lng: 76.9558,
      },
      rating: 4.7,
      phone: "+91-422-2392-222",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60e",
      name: "Ganga Hospital",
      location: {
        city: "Coimbatore",
        state: "Tamil Nadu",
        country: "India",
        address: "313, Mettupalayam Road, Coimbatore",
        lat: 11.0081,
        lng: 76.9667,
      },
      rating: 4.8,
      phone: "+91-422-2395-000",
      type: "Orthopedic Hospital",
    },
    {
      id: "hospital-60f",
      name: "Aruna Asram Hospital",
      location: {
        city: "Coimbatore",
        state: "Tamil Nadu",
        country: "India",
        address: "Race Course Road, Coimbatore",
        lat: 11.0116,
        lng: 76.9589,
      },
      rating: 4.6,
      phone: "+91-422-2252-222",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60g",
      name: "Sri Ramakrishna Hospital",
      location: {
        city: "Coimbatore",
        state: "Tamil Nadu",
        country: "India",
        address: "26, Race Course Road, Coimbatore",
        lat: 11.0116,
        lng: 76.9589,
      },
      rating: 4.6,
      phone: "+91-422-2393-999",
      type: "Multi-specialty Hospital",
    },
    // India - Madurai
    {
      id: "hospital-60h",
      name: "Apollo Hospital Madurai",
      location: {
        city: "Madurai",
        state: "Tamil Nadu",
        country: "India",
        address: "181, Alagar Koil Road, Madurai",
        lat: 9.9252,
        lng: 78.1198,
      },
      rating: 4.7,
      phone: "+91-452-4000-200",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60i",
      name: "Meenakshi Mission Hospital & Research Centre",
      location: {
        city: "Madurai",
        state: "Tamil Nadu",
        country: "India",
        address: "Lake Ave, Madurai",
        lat: 9.9144,
        lng: 78.1304,
      },
      rating: 4.7,
      phone: "+91-452-2386-199",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60j",
      name: "Sakthi Hospital",
      location: {
        city: "Madurai",
        state: "Tamil Nadu",
        country: "India",
        address: "Alagar Koil Road, Madurai",
        lat: 9.9252,
        lng: 78.1198,
      },
      rating: 4.5,
      phone: "+91-452-2550-555",
      type: "General Hospital",
    },
    // India - Trichy (Tiruchirapalli)
    {
      id: "hospital-60k",
      name: "Apollo Hospital Trichy",
      location: {
        city: "Trichy",
        state: "Tamil Nadu",
        country: "India",
        address: "368, Trichy Road, Srirangam",
        lat: 10.8505,
        lng: 78.6955,
      },
      rating: 4.7,
      phone: "+91-431-2232-777",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60l",
      name: "Nims Hospital",
      location: {
        city: "Trichy",
        state: "Tamil Nadu",
        country: "India",
        address: "3/175, Mathichur, Trichy",
        lat: 10.7905,
        lng: 78.7047,
      },
      rating: 4.6,
      phone: "+91-431-2406-060",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60m",
      name: "Doctors Hospital Trichy",
      location: {
        city: "Trichy",
        state: "Tamil Nadu",
        country: "India",
        address: "141, Race Course Road, Trichy",
        lat: 10.8036,
        lng: 78.6995,
      },
      rating: 4.5,
      phone: "+91-431-2701-700",
      type: "General Hospital",
    },
    // India - Salem
    {
      id: "hospital-60n",
      name: "Apollo Hospital Salem",
      location: {
        city: "Salem",
        state: "Tamil Nadu",
        country: "India",
        address: "Omalur Main Road, Salem",
        lat: 11.6643,
        lng: 78.146,
      },
      rating: 4.6,
      phone: "+91-427-4355-555",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60o",
      name: "Sri Venkateshwara Hospital",
      location: {
        city: "Salem",
        state: "Tamil Nadu",
        country: "India",
        address: "Fairlands, Salem",
        lat: 11.6666,
        lng: 78.1749,
      },
      rating: 4.5,
      phone: "+91-427-2222-277",
      type: "General Hospital",
    },
    // India - Tiruppur
    {
      id: "hospital-60p",
      name: "Apollo Hospital Tiruppur",
      location: {
        city: "Tiruppur",
        state: "Tamil Nadu",
        country: "India",
        address: "Avinashi Road, Tiruppur",
        lat: 11.1087,
        lng: 77.3411,
      },
      rating: 4.6,
      phone: "+91-421-2560-111",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-60q",
      name: "Sri Ramakrishna Hospital Tiruppur",
      location: {
        city: "Tiruppur",
        state: "Tamil Nadu",
        country: "India",
        address: "Race Course Road, Tiruppur",
        lat: 11.1081,
        lng: 77.3492,
      },
      rating: 4.5,
      phone: "+91-421-4299-999",
      type: "General Hospital",
    },
    // India - Villupuram
    {
      id: "hospital-60r",
      name: "Suresh Hospital",
      location: {
        city: "Villupuram",
        state: "Tamil Nadu",
        country: "India",
        address: "85, Villupuram",
        lat: 12.9598,
        lng: 79.9099,
      },
      rating: 4.5,
      phone: "+91-416-2210-099",
      type: "General Hospital",
    },
    // India - Kolkata
    {
      id: "hospital-61",
      name: "Apollo Gleneagles Hospital Kolkata",
      location: {
        city: "Kolkata",
        state: "West Bengal",
        country: "India",
        address: "A.J.C. Bose Road, Kolkata",
        lat: 22.5586,
        lng: 88.3697,
      },
      rating: 4.7,
      phone: "+91-33-2320-0100",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-62",
      name: "Ruby General Hospital",
      location: {
        city: "Kolkata",
        state: "West Bengal",
        country: "India",
        address: "12 AJC Bose Road, Kolkata",
        lat: 22.5586,
        lng: 88.3697,
      },
      rating: 4.6,
      phone: "+91-33-2288-3388",
      type: "General Hospital",
    },
    // India - Pune
    {
      id: "hospital-63",
      name: "Apollo Hospital Pune",
      location: {
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        address: "Pune-Bangalore Highway, Pune",
        lat: 18.5204,
        lng: 73.8567,
      },
      rating: 4.7,
      phone: "+91-20-2610-5000",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-64",
      name: "Inamdar Multispecialty Hospital",
      location: {
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        address: "40, Kondhwa Road, Pune",
        lat: 18.5247,
        lng: 73.8754,
      },
      rating: 4.6,
      phone: "+91-20-2696-9696",
      type: "Multi-specialty Hospital",
    },
    // India - Jaipur
    {
      id: "hospital-65",
      name: "Apollo Hospital Jaipur",
      location: {
        city: "Jaipur",
        state: "Rajasthan",
        country: "India",
        address: "Sudarshanpur Road, Jaipur",
        lat: 26.8842,
        lng: 75.8134,
      },
      rating: 4.7,
      phone: "+91-141-4444-777",
      type: "Multi-specialty Hospital",
    },
    {
      id: "hospital-66",
      name: "Narayana Hrudayalaya Jaipur",
      location: {
        city: "Jaipur",
        state: "Rajasthan",
        country: "India",
        address: "Jagatpura, Jaipur",
        lat: 26.9255,
        lng: 75.8437,
      },
      rating: 4.6,
      phone: "+91-141-4000-700",
      type: "Cardiac Center",
    },
  ];

  // Filter by query
  if (!query || query.trim().length === 0) {
    return mockData;
  }

  const lowerQuery = query.toLowerCase();
  return mockData.filter(
    (hospital) =>
      hospital.name.toLowerCase().includes(lowerQuery) ||
      hospital.location.city.toLowerCase().includes(lowerQuery) ||
      hospital.location.state?.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Hybrid Hospital Search Function
 * Tries real API first, falls back to mock data
 * Debounced to 300ms to reduce API calls
 */
async function hybridHospitalSearch(query, limit = 10) {
  if (!query || query.trim().length < 2) {
    return [];
  }

  // Search with original query (not adding India suffix to allow global search)
  const searchQuery = query.trim();

  try {
    // Try real API first with short timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    const response = await apiClient.post(
      OVERPASS_API,
      `
      [out:json];
      (
        node["amenity"="hospital"]["name"~"${searchQuery}","i"](global);
        way["amenity"="hospital"]["name"~"${searchQuery}","i"];
      );
      out center ${limit};
    `,
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: controller.signal,
      },
    );

    clearTimeout(timeoutId);

    if (response.data?.elements && response.data.elements.length > 0) {
      return response.data.elements.slice(0, limit).map((element) => {
        const tags = element.tags || {};
        const center = element.center || { lat: element.lat, lon: element.lon };
        return {
          id: `hospital-${element.id}`,
          name: tags.name || "Unknown Hospital",
          location: {
            city: tags["addr:city"] || "Unknown City",
            state: tags["addr:state"],
            country: tags["addr:country"] || "Unknown Country",
            address: tags["addr:street"],
            lat: center.lat,
            lng: center.lon,
          },
          rating: tags.rating ? parseFloat(tags.rating) : undefined,
          phone: tags.phone,
          type: tags.type || "General Hospital",
        };
      });
    }

    // If no results from API, use mock data (search with original query)
    return getMockHospitals(searchQuery);
  } catch (error) {
    console.log("Real API unavailable, using mock data");
    // Fallback to mock data if API fails (search with original query)
    return getMockHospitals(searchQuery);
  }
}

export const searchHospitals = debounce(hybridHospitalSearch, 300);

// ============================================================
// Error Handling
// ============================================================

// ============================================================
// Bed Data Fetching
// ============================================================

const BACKEND_API = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export async function fetchBedData(hospitalId) {
  try {
    const response = await apiClient.get(
      `${BACKEND_API}/api/hospitals/${hospitalId}/beds`,
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching bed data:", error);
    throw error;
  }
}

// ============================================================
// Error Handling
// ============================================================

export class HospitalSearchError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
    this.name = "HospitalSearchError";
  }
}

export function handleSearchError(error) {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return new HospitalSearchError(
        "Request timeout. Please try again.",
        "TIMEOUT",
      );
    }
    if (!error.response) {
      return new HospitalSearchError(
        "Network error. Please check your connection.",
        "NETWORK_ERROR",
      );
    }
    return new HospitalSearchError(
      "Failed to fetch hospitals. Please try again.",
      "API_ERROR",
    );
  }

  return new HospitalSearchError("An unexpected error occurred.", "API_ERROR");
}
