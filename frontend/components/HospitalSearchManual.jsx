import React, { useState } from "react";
import { Search, AlertCircle, Loader, MapPin, X } from "lucide-react";
import axios from "axios";

// ============================================================
// Type Definitions
// ============================================================

// ============================================================
// Tamil Nadu Hospital Suggestions
// ============================================================
const TAMIL_NADU_HOSPITALS = [
  {
    place_id: 1,
    name: "Apollo Hospitals Chennai",
    address: "Greams Road, Chennai, Tamil Nadu, India",
    lat: "13.0001",
    lon: "80.2288",
  },
  {
    place_id: 2,
    name: "Fortis Malar Hospital",
    address: "Kodambakkam, Chennai, Tamil Nadu, India",
    lat: "13.0075",
    lon: "80.2122",
  },
  {
    place_id: 3,
    name: "Sri Ramakrishna Hospital Coimbatore",
    address: "Coimbatore, Tamil Nadu, India",
    lat: "11.0081",
    lon: "76.9678",
  },
  {
    place_id: 4,
    name: "Madras Medical College",
    address: "Parry's, Chennai, Tamil Nadu, India",
    lat: "13.0577",
    lon: "80.2751",
  },
  {
    place_id: 5,
    name: "KMCH Hospital Madurai",
    address: "Madurai, Tamil Nadu, India",
    lat: "9.9252",
    lon: "78.1198",
  },
  {
    place_id: 6,
    name: "Government Medical College Tiruppur",
    address: "Tiruppur, Tamil Nadu, India",
    lat: "11.1085",
    lon: "77.3411",
  },
  {
    place_id: 7,
    name: "Billroth Hospital Chennai",
    address: "Alwarpet, Chennai, Tamil Nadu, India",
    lat: "13.0004",
    lon: "80.2542",
  },
  {
    place_id: 8,
    name: "Kauvery Hospital Chennai",
    address: "K.K. Nagar, Chennai, Tamil Nadu, India",
    lat: "13.0011",
    lon: "80.2268",
  },
  {
    place_id: 9,
    name: "Golden Hospital Ariyalur",
    address: "Ariyalur, Tamil Nadu, India",
    lat: "11.1408",
    lon: "79.0755",
  },
  {
    place_id: 10,
    name: "Government Hospital Ariyalur",
    address: "Ariyalur, Tamil Nadu, India",
    lat: "11.1427",
    lon: "79.0698",
  },
  {
    place_id: 11,
    name: "Saveetha Medical College Hospital",
    address: "Chennai, Tamil Nadu, India",
    lat: "12.8461",
    lon: "80.1357",
  },
  {
    place_id: 12,
    name: "SRM Medical College Hospital",
    address: "Kancheepuram, Tamil Nadu, India",
    lat: "12.8281",
    lon: "80.0403",
  },
  {
    place_id: 13,
    name: "Meenakshi Mission Hospital Madurai",
    address: "Madurai, Tamil Nadu, India",
    lat: "9.9252",
    lon: "78.1198",
  },
  {
    place_id: 14,
    name: "Dr. Agarwal's Eye Hospital Chennai",
    address: "Chennai, Tamil Nadu, India",
    lat: "13.0027",
    lon: "80.2362",
  },
  {
    place_id: 15,
    name: "Vijaya Hospital Coimbatore",
    address: "Coimbatore, Tamil Nadu, India",
    lat: "11.0081",
    lon: "76.9678",
  },
];

// ============================================================
// Hospital Search Manual Component
// ============================================================

export function HospitalSearchManual() {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  /**
   * Handle search button click
   * Fetches hospital data from OpenStreetMap Nominatim API
   * Or shows Tamil Nadu hospital suggestions if search is empty
   */
  const handleSearch = async () => {
    // If search is empty, show Tamil Nadu hospital suggestions
    if (!searchText.trim()) {
      setResults(TAMIL_NADU_HOSPITALS);
      setError(null);
      setHasSearched(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);
    setHasSearched(true);

    try {
      // Build API URL with hospital search query
      const query = `hospital ${searchText}, India`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query,
      )}&limit=5`;

      // Fetch data from Nominatim API
      const response = await axios.get(url, {
        timeout: 10000, // 10 second timeout
        headers: {
          "User-Agent": "AuraGuard Hospital Search v1.0", // Nominatim requires User-Agent
        },
      });

      // Check if we got results
      if (!response.data || response.data.length === 0) {
        setError("No hospitals found. Try a different search term.");
        setResults([]);
        setIsLoading(false);
        return;
      }

      // Transform API response to our format
      const hospitals = response.data
        .slice(0, 5) // Limit to 5 results
        .map((item) => ({
          place_id: item.place_id,
          name: item.name || "Unknown Hospital",
          address: item.display_name || "No address available",
          lat: item.lat,
          lon: item.lon,
        }));

      setResults(hospitals);
      setError(null);
    } catch (err) {
      // Handle errors
      if (axios.isAxiosError(err)) {
        if (err.code === "ECONNABORTED") {
          setError("Request timeout. Please try again.");
        } else if (!err.response) {
          setError("Network error. Please check your connection.");
        } else {
          setError("Failed to fetch hospitals. Please try again.");
        }
      } else {
        setError("An unexpected error occurred.");
      }
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle Enter key press to trigger search
   */
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  /**
   * Clear search and results
   */
  const handleClear = () => {
    setSearchText("");
    setResults([]);
    setError(null);
    setHasSearched(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Hospital Search</h2>
        <p className="text-gray-400 text-sm">
          Search for hospitals by name. Results powered by OpenStreetMap.
        </p>
      </div>

      {/* Search Input Section */}
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 mb-6">
        <div className="flex gap-2">
          {/* Search Input */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter hospital name (e.g., Ariyalur hospital)"
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded
                       text-white placeholder-gray-500 focus:outline-none focus:border-blue-500
                       focus:ring-1 focus:ring-blue-500 transition-colors"
            />
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600
                     disabled:cursor-not-allowed text-white font-semibold rounded
                     transition-colors flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                {searchText.trim() ? "Search" : "Show Suggestions"}
              </>
            )}
          </button>

          {/* Clear Button */}
          {(searchText || results.length > 0) && (
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-semibold">Error</p>
            <p className="text-red-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-8 text-center">
          <Loader className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
          <p className="text-gray-400">Searching for hospitals...</p>
        </div>
      )}

      {/* No Results Message */}
      {hasSearched && !isLoading && results.length === 0 && !error && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-8 text-center">
          <Search className="w-8 h-8 text-gray-500 mx-auto mb-3 opacity-50" />
          <p className="text-gray-400">No hospitals found</p>
          <p className="text-gray-500 text-sm mt-1">
            Try searching with a different hospital name
          </p>
        </div>
      )}

      {/* Results List */}
      {results.length > 0 && !isLoading && (
        <div className="space-y-3">
          {/* Results Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">
              {searchText.trim()
                ? "Search Results"
                : "Popular Tamil Nadu Hospitals"}
            </h3>
            <span className="text-xs bg-blue-900/30 text-blue-400 px-3 py-1 rounded-full">
              {results.length} result{results.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Hospital Cards */}
          {results.map((hospital, index) => (
            <div
              key={hospital.place_id}
              className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-blue-600
                       transition-colors hover:bg-gray-800/50"
            >
              {/* Hospital Number and Name */}
              <div className="flex items-start gap-3 mb-2">
                <span className="text-xs font-bold text-blue-400 bg-blue-900/30 px-2 py-1 rounded">
                  #{index + 1}
                </span>
                <h4 className="text-white font-semibold text-lg flex-1">
                  {hospital.name}
                </h4>
              </div>

              {/* Address */}
              <div className="flex items-start gap-2 ml-0">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-1" />
                <p className="text-gray-300 text-sm break-words">
                  {hospital.address}
                </p>
              </div>

              {/* Coordinates (if available) */}
              {hospital.lat && hospital.lon && (
                <div className="mt-2 text-xs text-gray-500 ml-6">
                  📍 Lat: {hospital.lat.substring(0, 8)}, Lon:{" "}
                  {hospital.lon.substring(0, 8)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Helper Text */}
      {!hasSearched && results.length === 0 && !isLoading && !error && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 text-center text-gray-400 text-sm">
          <p>💡 Click "Show Suggestions" to see popular Tamil Nadu hospitals</p>
          <p className="text-gray-500 text-xs mt-1">
            Or enter a hospital name to search across India
          </p>
        </div>
      )}
    </div>
  );
}

export default HospitalSearchManual;
