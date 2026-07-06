import React from "react";
import { Users, MoreVertical } from "lucide-react";

export const NurseGrid = ({ nurses, onSelectNurse }) => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Users className="text-blue-400" size={20} />
        Nursing Staff & Patient Load
      </h2>
      <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-300 transition-colors">
        Manage Shifts
      </button>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {nurses.map((nurse) => (
        <div
          key={nurse.id}
          onClick={() => onSelectNurse?.(nurse)}
          className="bg-slate-900 border border-slate-800 rounded-lg p-4 hover:border-slate-600 transition-all cursor-pointer group"
        >
          <div className="flex justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-blue-400 transition-colors">
                <Users size={20} />
              </div>
              <div>
                <h4 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                  {nurse.name}
                </h4>
                <p className="text-xs text-slate-500">{nurse.department}</p>
              </div>
            </div>
            <div className="text-slate-600">
              <MoreVertical size={16} />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase text-slate-500 font-bold">
                Status
              </span>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-2 h-2 rounded-full ${
                    nurse.status === "On Duty"
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-slate-600"
                  }`}
                />
                <span className="text-xs text-slate-300">{nurse.status}</span>
              </div>
            </div>
            <div className="space-y-1 text-right">
              <span className="text-[10px] uppercase text-slate-500 font-bold">
                Patients Assigned
              </span>
              <p className="text-xs text-blue-400 font-mono font-bold">
                {nurse.patients}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
