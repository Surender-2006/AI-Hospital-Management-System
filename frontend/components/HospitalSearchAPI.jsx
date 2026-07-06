import React, { useState } from "react";
import { Search, AlertCircle, Loader, MapPin, X } from "lucide-react";
import axios from "axios";

// ============================================================
// Type Definitions
// ============================================================

// ============================================================
// Hospital Search Component
// ============================================================

export function HospitalSearch() {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  /**
   * Handle search button click
   * Fetches data from OpenStreetMap Nominatim API
   * API Format: https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${searchText}, India
   */
  const handleSearch = async () => {
    // Validate input
    if (!searchText.trim()) {
      setError("Please enter a search term");
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults([]);
    setHasSearched(true);

    try {
      // Build API URL - append ", India" to search text
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
        searchText,
      )}, India`;

      // Fetch data from Nominatim API
      const response = await axios.get(url, {
        timeout: 10000, // 10 second timeout
        headers: {
          "User-Agent": "AuraGuard Hospital Search v1.0", // Nominatim requires User-Agent
        },
      });

      // Check if response array is empty
      if (!response.data || response.data.length === 0) {
        setError("No hospitals found");
        setResults([]);
        setIsLoading(false);
        return;
      }

      // Transform API response - show display_name, lat, lon
      const data = response.data
        .slice(0, 5) // Limit to 5 results
        .map((item) => ({
          place_id: item.place_id,
          display_name: item.display_name,
          lat: item.lat,
          lon: item.lon,
        }));

      setResults(data);
      setError(null);
    } catch (err) {
      // Handle errors properly
      if (axios.isAxiosError(err)) {
        if (err.code === "ECONNABORTED") {
          setError("Request timeout. Please try again.");
        } else if (!err.response) {
          setError("Network error. Please check your connection.");
        } else {
          setError("Failed to fetch data. Please try again.");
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
                Search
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
            <h3 className="text-lg font-semibold text-white">Search Results</h3>
            <span className="text-xs bg-blue-900/30 text-blue-400 px-3 py-1 rounded-full">
              {results.length} result{results.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Result Cards */}
          {results.map((result, index) => (
            <div
              key={result.place_id}
              className="bg-gray-900 border border-gray-700 rounded-lg p-4 hover:border-blue-600
                       transition-colors hover:bg-gray-800/50"
            >
              {/* Result Number and Name */}
              <div className="flex items-start gap-3 mb-3">
                <span className="text-xs font-bold text-blue-400 bg-blue-900/30 px-2 py-1 rounded">
                  #{index + 1}
                </span>
                <p className="text-white font-semibold text-base flex-1 break-words">
                  {result.display_name}
                </p>
              </div>

              {/* Latitude and Longitude */}
              <div className="ml-0 space-y-2">
                <div className="flex items-center gap-2 text-gray-300 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span>
                    Latitude:{" "}
                    <span className="font-mono text-blue-400">
                      {result.lat}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-300 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span>
                    Longitude:{" "}
                    <span className="font-mono text-blue-400">
                      {result.lon}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Helper Text */}
      {!hasSearched && results.length === 0 && !isLoading && !error && (
        <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 text-center text-gray-400 text-sm">
          <p>💡 Enter a hospital name and click Search to get started</p>
          <p className="text-gray-500 text-xs mt-1">
            Powered by OpenStreetMap Nominatim
          </p>
        </div>
      )}
    </div>
  );
}

export default HospitalSearch;
