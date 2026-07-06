import React from "react";
import { User, Activity, MoreVertical } from "lucide-react";

export const DoctorGrid = ({ doctors, onSelectDoctor }) => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Activity className="text-emerald-400" size={20} />
        Staff Readiness & Workload
      </h2>
      <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-300 transition-colors">
        Optimize Shifts
      </button>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {doctors.map((doc) => (
        <div
          key={doc.id}
          onClick={() => onSelectDoctor?.(doc)}
          className="bg-slate-900 border border-slate-800 rounded-lg p-4 hover:border-slate-600 transition-all cursor-pointer group"
        >
          <div className="flex justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                <User size={20} />
              </div>
              <div>
                <h4 className="font-medium text-white group-hover:text-blue-400 transition-colors">
                  {doc.name}
                </h4>
                <p className="text-xs text-slate-500">{doc.specialty}</p>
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
                    doc.status === "Available"
                      ? "bg-emerald-500 animate-pulse"
                      : doc.status === "Emergency"
                        ? "bg-red-500 glow-red"
                        : doc.status === "In Surgery"
                          ? "bg-blue-500"
                          : "bg-slate-600"
                  }`}
                />
                <span className="text-xs text-slate-300">{doc.status}</span>
              </div>
            </div>
            <div className="space-y-1 text-right">
              <span className="text-[10px] uppercase text-slate-500 font-bold">
                Performance
              </span>
              <p className="text-xs text-emerald-400 font-mono">
                {doc.performanceScore}/10
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-1">
            <div className="flex justify-between text-[10px] uppercase font-bold text-slate-500">
              <span>Workload</span>
              <span>{doc.workload}%</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full">
              <div
                className={`h-full rounded-full ${doc.workload > 80 ? "bg-red-500" : "bg-emerald-500"}`}
                style={{ width: `${doc.workload}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
