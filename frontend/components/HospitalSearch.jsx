import React, { useState, useRef, useEffect } from "react";
import { Search, X, MapPin, Star, AlertCircle, Loader } from "lucide-react";
import {
  searchHospitals,
  handleSearchError,
} from "../services/hospitalService";

export function HospitalSearchBar({
  onSelectHospital,
  placeholder = "Search hospitals...",
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  /**
   * Handle search with debouncing
   * Debounce is built into the searchHospitals function (300ms)
   */
  useEffect(() => {
    const performSearch = async () => {
      if (!query || query.trim().length < 2) {
        setResults([]);
        setError(null);
        setIsOpen(false);
        return;
      }

      setIsLoading(true);
      setError(null);
      setSelectedIndex(-1);

      try {
        const hospitals = await searchHospitals(query);
        setResults(hospitals);
        setIsOpen(true);

        if (hospitals.length === 0) {
          setError("No hospitals found");
        }
      } catch (err) {
        const searchError = handleSearchError(err);
        setError(searchError.message);
        setResults([]);
        setIsOpen(true);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [query]);

  /**
   * Handle click outside to close dropdown
   */
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /**
   * Handle keyboard navigation (arrow keys, Enter)
   */
  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < results.length - 1 ? prev + 1 : prev,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleSelectHospital(results[selectedIndex]);
        }
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        break;
      default:
        break;
    }
  };

  /**
   * Handle hospital selection
   */
  const handleSelectHospital = (hospital) => {
    onSelectHospital?.(hospital);
    setQuery(hospital.name);
    setIsOpen(false);
    setResults([]);
  };

  /**
   * Clear search
   */
  const handleClear = () => {
    setQuery("");
    setResults([]);
    setError(null);
    setIsOpen(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-2.5 bg-gray-900 border border-gray-700 rounded-lg
                     text-white placeholder-gray-500 focus:outline-none focus:border-blue-500
                     focus:ring-1 focus:ring-blue-500 transition-colors"
        />

        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300
                       transition-colors"
            aria-label="Clear search"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Loading Spinner */}
      {isLoading && (
        <div className="absolute right-10 top-1/2 -translate-y-1/2">
          <Loader className="w-5 h-5 text-blue-500 animate-spin" />
        </div>
      )}

      {/* Dropdown Results */}
      {isOpen && (
        <div
          className="absolute top-full left-0 right-0 mt-2 bg-gray-900 border border-gray-700 rounded-lg
                     shadow-lg z-50 max-h-96 overflow-y-auto"
        >
          {/* Error State */}
          {error && !isLoading && (
            <div className="p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-400 mb-2">
                {error.includes("No hospitals") ? (
                  <>
                    <Search className="w-5 h-5" />
                    <span>{error}</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="text-red-400">{error}</span>
                  </>
                )}
              </div>
              <p className="text-xs text-gray-500">
                Try searching with a different query
              </p>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="p-6 text-center">
              <Loader className="w-6 h-6 text-blue-500 animate-spin mx-auto mb-2" />
              <p className="text-sm text-gray-400">Searching hospitals...</p>
            </div>
          )}

          {/* Results List */}
          {!isLoading && results.length > 0 && (
            <ul className="divide-y divide-gray-700">
              {results.map((hospital, index) => (
                <li key={hospital.id}>
                  <button
                    onClick={() => handleSelectHospital(hospital)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      index === selectedIndex
                        ? "bg-blue-900/30 border-l-2 border-blue-500"
                        : "hover:bg-gray-800"
                    }`}
                  >
                    {/* Hospital Name */}
                    <div className="font-semibold text-white truncate">
                      {hospital.name}
                    </div>

                    {/* Location Info */}
                    <div className="flex items-start gap-1 mt-1 text-sm text-gray-400">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div className="flex flex-col">
                        <span>
                          {hospital.location.city}
                          {hospital.location.state &&
                            `, ${hospital.location.state}`}
                        </span>
                        <span className="text-xs text-gray-500">
                          {hospital.location.country}
                        </span>
                      </div>
                    </div>

                    {/* Rating and Type */}
                    <div className="flex items-center gap-2 mt-2">
                      {hospital.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium text-yellow-400">
                            {hospital.rating.toFixed(1)}
                          </span>
                        </div>
                      )}
                      {hospital.type && (
                        <span className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded">
                          {hospital.type}
                        </span>
                      )}
                    </div>

                    {/* Contact Info */}
                    {hospital.phone && (
                      <div className="text-xs text-gray-500 mt-2">
                        {hospital.phone}
                      </div>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Empty State */}
          {!isLoading &&
            results.length === 0 &&
            !error &&
            query.length >= 2 && (
              <div className="p-4 text-center text-gray-400">
                <p className="text-sm">
                  No hospitals found. Try another search.
                </p>
              </div>
            )}

          {/* Help Text */}
          {!isLoading && results.length > 0 && (
            <div className="px-4 py-2 bg-gray-800 border-t border-gray-700 flex items-center justify-between">
              <span className="text-xs text-gray-500">
                {results.length} result{results.length !== 1 ? "s" : ""}
              </span>
              <span className="text-xs text-gray-500">
                ↑↓ Navigate • Enter Select • Esc Close
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default HospitalSearchBar;
