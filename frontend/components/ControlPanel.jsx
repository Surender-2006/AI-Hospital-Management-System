import React from "react";
import {
  Activity,
  Users,
  Clock,
  Stethoscope,
  BedDouble,
  ArrowUpRight,
  ShieldAlert,
} from "lucide-react";

const MetricCard = ({ label, value, icon, trend, color, onClick }) => (
  <div
    onClick={onClick}
    className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col justify-between cursor-pointer hover:border-slate-600 hover:bg-slate-900/70 transition-all duration-200"
  >
    <div className="flex justify-between items-start">
      <div className={`p-2 rounded-lg bg-${color}-500/10 text-${color}-400`}>
        {icon}
      </div>
      {trend && (
        <span className="text-xs font-mono text-emerald-400 flex items-center bg-emerald-400/10 px-2 py-0.5 rounded">
          {trend} <ArrowUpRight size={12} className="ml-1" />
        </span>
      )}
    </div>
    <div className="mt-4">
      <h3 className="text-slate-400 text-sm font-medium">{label}</h3>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
  </div>
);

export const LiveMetrics = ({ stats, onMetricClick }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    <MetricCard
      label="Load Level"
      value={`${stats.loadLevel.toFixed(1)}%`}
      icon={<Activity size={20} />}
      trend="+2%"
      color="blue"
      onClick={() => onMetricClick?.("loadLevel")}
    />

    <MetricCard
      label="Waiting Patients"
      value={stats.waitingCount}
      icon={<Users size={20} />}
      trend="-5"
      color="amber"
      onClick={() => onMetricClick?.("waitingPatients")}
    />

    <MetricCard
      label="Avg. Wait Time"
      value={`${stats.avgWaitTime}m`}
      icon={<Clock size={20} />}
      color="indigo"
      onClick={() => onMetricClick?.("avgWaitTime")}
    />

    <MetricCard
      label="Active Doctors"
      value={stats.doctorsActive}
      icon={<Stethoscope size={20} />}
      color="emerald"
      onClick={() => onMetricClick?.("activeDoctors")}
    />
  </div>
);

export const BedStatusGrid = ({ beds, onBedClick }) => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <BedDouble className="text-blue-400" size={20} />
        Real-time Bed Utilization
      </h2>
    </div>
    <div className="space-y-4">
      {beds.map((bed) => {
        const usage = Math.round((bed.occupied / bed.total) * 100);
        const barColor =
          usage > 85
            ? "bg-red-500"
            : usage > 60
              ? "bg-amber-500"
              : "bg-emerald-500";
        return (
          <button
            key={bed.type}
            onClick={() => onBedClick?.(bed.type)}
            className="w-full text-left space-y-2 p-3 rounded-lg hover:bg-slate-800/50 transition-colors cursor-pointer"
          >
            <div className="flex justify-between text-sm">
              <span className="text-slate-300 font-medium">{bed.type}</span>
              <span className="text-slate-400">
                {bed.occupied} / {bed.total} Occupied
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-1000 ${barColor}`}
                style={{ width: `${usage}%` }}
              />
            </div>
          </button>
        );
      })}
    </div>
  </div>
);

export const OperationalFeed = ({ logs }) => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl flex flex-col h-full overflow-hidden">
    <div className="p-4 border-b border-slate-800 bg-slate-900/60 flex items-center gap-2">
      <ShieldAlert size={18} className="text-emerald-400" />
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
        Operational Log
      </h2>
    </div>
    <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
      {logs.map((log) => (
        <div
          key={log.id}
          className="flex gap-3 items-start border-l-2 border-slate-700 pl-3"
        >
          <span className="text-slate-500 shrink-0">{log.timestamp}</span>
          <span
            className={`
            ${
              log.type === "CRITICAL"
                ? "text-red-400"
                : log.type === "ALERT"
                  ? "text-amber-400"
                  : log.type === "SUCCESS"
                    ? "text-emerald-400"
                    : "text-blue-300"
            }
          `}
          >
            [{log.type}] {log.event}
          </span>
        </div>
      ))}
    </div>
  </div>
);
