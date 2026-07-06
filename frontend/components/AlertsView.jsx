import React from "react";
import { AlertTriangle, Info, CheckCircle, Bell } from "lucide-react";

export const AlertsView = ({ logs }) => {
  const getIcon = (type) => {
    switch(type) {
      case 'ALERT': return <AlertTriangle className="text-red-400" size={20} />;
      case 'SUCCESS': return <CheckCircle className="text-emerald-400" size={20} />;
      case 'INFO': return <Info className="text-blue-400" size={20} />;
      default: return <Bell className="text-slate-400" size={20} />;
    }
  };

  const getStyle = (type) => {
    switch(type) {
      case 'ALERT': return 'border-red-500/30 bg-red-500/5';
      case 'SUCCESS': return 'border-emerald-500/30 bg-emerald-500/5';
      case 'INFO': return 'border-blue-500/30 bg-blue-500/5';
      default: return 'border-slate-800 bg-slate-900/50';
    }
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Bell className="text-blue-400" size={20} />
          System Alerts & Notifications
        </h2>
        <div className="flex gap-2">
          <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-300 transition-colors">
            Mark all read
          </button>
        </div>
      </div>
      <div className="space-y-4">
        {logs.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No alerts to display.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className={`p-4 rounded-xl border ${getStyle(log.type)} flex items-start gap-4 transition-all hover:bg-slate-800/80`}>
              <div className="mt-1">
                {getIcon(log.type)}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-semibold text-slate-200">{log.type === 'ALERT' ? 'Critical Alert' : log.type === 'SUCCESS' ? 'System Success' : 'System Information'}</h4>
                  <span className="text-xs text-slate-500 font-mono">{log.timestamp}</span>
                </div>
                <p className="text-sm text-slate-400">{log.event}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
