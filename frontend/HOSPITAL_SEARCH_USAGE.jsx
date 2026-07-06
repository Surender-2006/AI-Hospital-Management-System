/**
 * HOSPITAL SEARCH MANUAL COMPONENT - USAGE EXAMPLES
 *
 * This file shows how to use the HospitalSearchManual component
 * in your React application
 */

// ============================================================
// EXAMPLE 1: Standalone Component Usage
// ============================================================

import React from "react";
import { HospitalSearchManual } from "./components/HospitalSearchManual";

/**
 * Simple page with just the hospital search component
 */
export function HospitalSearchPage() {
  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <HospitalSearchManual />
    </div>
  );
}

// ============================================================
// EXAMPLE 2: In a Modal
// ============================================================

export function HospitalSearchModal() {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
      >
        Search Hospitals
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-lg max-h-[90vh] overflow-y-auto w-full max-w-2xl mx-4">
            <div className="sticky top-0 flex justify-between items-center p-4 border-b border-gray-700 bg-slate-900">
              <h2 className="text-xl font-bold text-white">Search Hospitals</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              <HospitalSearchManual />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================================
// EXAMPLE 3: With Selected Hospital Handler
// ============================================================

export function HospitalSearchWithHandler() {
  const [selectedHospital, setSelectedHospital] = React.useState(null);

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      <div className="grid grid-cols-2 gap-8">
        {/* Search Component */}
        <div>
          <HospitalSearchManual />
        </div>

        {/* Selected Hospital Display */}
        <div>
          {selectedHospital ? (
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4">
                Selected Hospital
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-sm">Name</p>
                  <p className="text-white font-semibold">
                    {selectedHospital.name}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm">Address</p>
                  <p className="text-white">{selectedHospital.address}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 text-center text-gray-400">
              Select a hospital from the search results
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// EXAMPLE 4: In Dashboard Tab
// ============================================================

export function DashboardWithHospitalSearch() {
  const [activeTab, setActiveTab] = React.useState("overview");

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Tabs */}
      <div className="border-b border-gray-700">
        <div className="flex">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-6 py-4 font-semibold ${
              activeTab === "overview"
                ? "text-white border-b-2 border-blue-500"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Dashboard Overview
          </button>
          <button
            onClick={() => setActiveTab("hospital-search")}
            className={`px-6 py-4 font-semibold ${
              activeTab === "hospital-search"
                ? "text-white border-b-2 border-blue-500"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Hospital Search
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        {activeTab === "overview" && (
          <div className="text-gray-400">
            <p>Dashboard overview content here...</p>
          </div>
        )}

        {activeTab === "hospital-search" && <HospitalSearchManual />}
      </div>
    </div>
  );
}

// ============================================================
// EXAMPLE 5: Minimal Standalone Version
// ============================================================

/**
 * Use the component in any React component
 */
export function SimpleUsage() {
  return (
    <main className="bg-slate-950 min-h-screen">
      <HospitalSearchManual />
    </main>
  );
}

// Export default for quick testing
export default HospitalSearchPage;
