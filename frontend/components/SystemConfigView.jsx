import React from "react";
import { Settings, Shield, Globe, Database, Cpu } from "lucide-react";

export const SystemConfigView = () => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center gap-3 mb-8">
      <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
        <Settings size={24} />
      </div>
      <div>
        <h2 className="text-xl font-bold text-white">System Configuration</h2>
        <p className="text-sm text-slate-500">Manage control tower settings and preferences</p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* General Settings */}
      <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-5">
        <h3 className="text-md font-bold text-slate-300 flex items-center gap-2 mb-4">
          <Globe size={18} className="text-blue-400" />
          General
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <p className="text-sm font-medium text-slate-200">Facility Timezone</p>
              <p className="text-xs text-slate-500">Sets the default timezone for all logs</p>
            </div>
            <select className="bg-slate-800 border border-slate-700 text-sm text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none">
              <option>UTC -05:00 (EST)</option>
              <option>UTC +00:00 (GMT)</option>
              <option>UTC +05:30 (IST)</option>
            </select>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-slate-200">Theme</p>
              <p className="text-xs text-slate-500">Interface color preference</p>
            </div>
            <select className="bg-slate-800 border border-slate-700 text-sm text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none">
              <option>Dark Mode</option>
              <option>Light Mode</option>
              <option>System Default</option>
            </select>
          </div>
        </div>
      </div>

      {/* Security Settings */}
      <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-5">
        <h3 className="text-md font-bold text-slate-300 flex items-center gap-2 mb-4">
          <Shield size={18} className="text-emerald-400" />
          Security
        </h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <p className="text-sm font-medium text-slate-200">Two-Factor Auth</p>
              <p className="text-xs text-slate-500">Require 2FA for all staff accounts</p>
            </div>
            <div className="w-10 h-5 bg-emerald-500 rounded-full flex items-center p-1 cursor-pointer">
              <div className="w-3.5 h-3.5 bg-white rounded-full translate-x-4"></div>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-slate-200">Session Timeout</p>
              <p className="text-xs text-slate-500">Auto-logout duration</p>
            </div>
            <select className="bg-slate-800 border border-slate-700 text-sm text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none">
              <option>15 Minutes</option>
              <option>30 Minutes</option>
              <option>1 Hour</option>
              <option>Never</option>
            </select>
          </div>
        </div>
      </div>

      {/* Database & Integrations */}
      <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-5 md:col-span-2">
        <h3 className="text-md font-bold text-slate-300 flex items-center gap-2 mb-4">
          <Database size={18} className="text-purple-400" />
          System Health & Integrations
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 border border-slate-700 rounded-lg bg-slate-800/50 flex flex-col items-center justify-center text-center">
            <Cpu size={24} className="text-emerald-400 mb-2" />
            <span className="text-sm font-bold text-white mb-1">AI Triage Module</span>
            <span className="text-xs text-emerald-400 font-medium">Connected</span>
          </div>
          <div className="p-4 border border-slate-700 rounded-lg bg-slate-800/50 flex flex-col items-center justify-center text-center">
            <Database size={24} className="text-emerald-400 mb-2" />
            <span className="text-sm font-bold text-white mb-1">EHR Database</span>
            <span className="text-xs text-emerald-400 font-medium">Synced (1m ago)</span>
          </div>
          <div className="p-4 border border-slate-700 rounded-lg bg-slate-800/50 flex flex-col items-center justify-center text-center">
            <Globe size={24} className="text-yellow-400 mb-2" />
            <span className="text-sm font-bold text-white mb-1">External APIs</span>
            <span className="text-xs text-yellow-400 font-medium">Degraded</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);
