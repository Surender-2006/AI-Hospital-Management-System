import React, { useState } from "react";
import { BedDouble, User, CheckCircle } from "lucide-react";

const BedBlock = ({ isOccupied, bedNumber, patientName, onClick }) => (
  <div
    onClick={onClick}
    className={`
      relative group cursor-pointer transition-all duration-300 transform hover:scale-105
      ${
        isOccupied
          ? "bg-gradient-to-br from-red-500/30 to-red-600/20 border-red-500/50"
          : "bg-gradient-to-br from-emerald-500/30 to-emerald-600/20 border-emerald-500/50"
      }
      border rounded-lg p-2 flex flex-col items-center justify-center
      hover:shadow-lg hover:shadow-opacity-20
    `}
    title={
      isOccupied
        ? `Bed ${bedNumber}: Occupied by ${patientName || "Patient"}`
        : `Bed ${bedNumber}: Vacant`
    }
  >
    {/* Bed Icon */}
    <div
      className={`
      w-8 h-6 rounded-md flex items-center justify-center
      ${isOccupied ? "bg-red-500/40" : "bg-emerald-500/40"}
    `}
    >
      {isOccupied ? (
        <User size={14} className="text-red-200" />
      ) : (
        <CheckCircle size={14} className="text-emerald-200" />
      )}
    </div>

    {/* Bed Number */}
    <span
      className={`text-[10px] mt-1 font-mono ${isOccupied ? "text-red-300" : "text-emerald-300"}`}
    >
      {bedNumber}
    </span>

    {/* Status Indicator */}
    <div
      className={`
      absolute -top-1 -right-1 w-3 h-3 rounded-full border border-slate-800
      ${isOccupied ? "bg-red-500" : "bg-emerald-500"}
    `}
    />
  </div>
);

const WardBedGrid = ({ wardName, totalBeds, occupiedBeds, onBedClick }) => {
  const vacantBeds = totalBeds - occupiedBeds;
  const occupancyRate = Math.round((occupiedBeds / totalBeds) * 100);
  // Determine status color based on occupancy
  const getStatusColor = () => {
    if (occupancyRate > 85) return "text-red-400";
    if (occupancyRate > 60) return "text-amber-400";
    return "text-emerald-400";
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
      {/* Ward Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <BedDouble size={18} className={getStatusColor()} />
          <h3 className="font-bold text-white">{wardName}</h3>
        </div>
        <div className="text-right">
          <p className={`text-lg font-bold ${getStatusColor()}`}>
            {vacantBeds}{" "}
            <span className="text-slate-400 text-sm">/ {totalBeds}</span>
          </p>
          <p className="text-xs text-slate-500">Vacant Beds</p>
        </div>
      </div>

      {/* Occupancy Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-400">Occupancy</span>
          <span className={getStatusColor()}>{occupancyRate}%</span>
        </div>
        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              occupancyRate > 85
                ? "bg-red-500"
                : occupancyRate > 60
                  ? "bg-amber-500"
                  : "bg-emerald-500"
            }`}
            style={{ width: `${occupancyRate}%` }}
          />
        </div>
      </div>

      {/* Individual Bed Grid */}
      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: totalBeds }, (_, i) => i + 1).map((bedNumber) => {
          const isOccupied = bedNumber <= occupiedBeds;
          return (
            <BedBlock
              key={bedNumber}
              bedNumber={bedNumber}
              isOccupied={isOccupied}
              onClick={() => onBedClick?.(bedNumber, isOccupied)}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-4 pt-3 border-t border-slate-700">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-emerald-500" />
          <span className="text-xs text-slate-400">Vacant</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-xs text-slate-400">Occupied</span>
        </div>
      </div>
    </div>
  );
};

export const RealisticBedGrid = ({ beds, onBedClick }) => {
  const [selectedWard, setSelectedWard] = useState(null);

  const handleBedClick = (wardName, bedNumber, isOccupied) => {
    setSelectedWard(wardName);
    onBedClick?.(wardName, bedNumber, isOccupied);
  };

  // Calculate total statistics
  const totalBeds = beds.reduce((sum, bed) => sum + bed.total, 0);
  const totalOccupied = beds.reduce((sum, bed) => sum + bed.occupied, 0);
  const totalVacant = totalBeds - totalOccupied;
  const overallOccupancy = Math.round((totalOccupied / totalBeds) * 100);

  return (
    <div className="space-y-4">
      {/* Overall Summary */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <BedDouble size={24} className="text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Hospital Bed Overview
              </h2>
              <p className="text-sm text-slate-400">
                Real-time bed availability across all wards
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-white">{totalVacant}</p>
            <p className="text-sm text-slate-400">Total Vacant Beds</p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Overall Hospital Occupancy</span>
            <span
              className={`font-bold ${
                overallOccupancy > 85
                  ? "text-red-400"
                  : overallOccupancy > 60
                    ? "text-amber-400"
                    : "text-emerald-400"
              }`}
            >
              {overallOccupancy}%
            </span>
          </div>
          <div className="w-full bg-slate-700 h-3 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                overallOccupancy > 85
                  ? "bg-red-500"
                  : overallOccupancy > 60
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${overallOccupancy}%` }}
            />
          </div>
          <div className="flex justify-between text-xs mt-1 text-slate-500">
            <span>{totalOccupied} occupied</span>
            <span>{totalVacant} available</span>
          </div>
        </div>
      </div>

      {/* Ward-wise Bed Grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {beds.map((bed) => (
          <WardBedGrid
            key={bed.type}
            wardName={bed.type}
            totalBeds={bed.total}
            occupiedBeds={bed.occupied}
            onBedClick={(bedNumber, isOccupied) =>
              handleBedClick(bed.type, bedNumber, isOccupied)
            }
          />
        ))}
      </div>
    </div>
  );
};

export default RealisticBedGrid;
