import React, { useState } from "react";
import {
  Send,
  Loader2,
  ShieldAlert,
  CheckCircle2,
  ClipboardCheck,
  Stethoscope as DoctorIcon,
  AlertTriangle,
} from "lucide-react";
import { hospitalAI } from "../services/geminiService";
import { Severity } from "../types";

export const EmergencyModule = ({ onCaseCreated }) => {
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleTriage = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setLoading(true);
    try {
      const diagnosis = await hospitalAI.analyzeEmergency(symptoms);
      setResult(diagnosis);
      onCaseCreated(diagnosis);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const severityColors = {
    [Severity.LOW]: "text-emerald-400 bg-emerald-400/10",
    [Severity.MEDIUM]: "text-blue-400 bg-blue-400/10",
    [Severity.HIGH]: "text-amber-400 bg-amber-400/10",
    [Severity.CRITICAL]: "text-red-400 bg-red-400/10 glow-red",
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert size={18} className="text-red-500" />
          AI Priority Triage
        </h2>
      </div>

      <div className="p-6">
        <form onSubmit={handleTriage} className="space-y-4">
          <div className="relative">
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe patient symptoms, age, and vital trends..."
              className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-4 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors resize-none font-mono"
            />

            <div className="absolute bottom-3 right-3 flex gap-2">
              <button
                type="submit"
                disabled={loading || !symptoms.trim()}
                className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Send size={16} />
                )}
                Analyze
              </button>
            </div>
          </div>
        </form>

        {result && (
          <div className="mt-6 space-y-4 border-t border-slate-800 pt-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500 uppercase font-bold tracking-widest">
                Severity Level
              </span>
              <span
                className={`px-3 py-1 rounded text-xs font-bold uppercase ${severityColors[result.severity]}`}
              >
                {result.severity}
              </span>
            </div>

            <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
              <div className="flex gap-3 mb-3">
                <ClipboardCheck className="text-blue-400 shrink-0" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">
                    Predicted Risk
                  </p>
                  <p className="text-sm text-slate-200 mt-0.5">
                    {result.riskPrediction}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <DoctorIcon className="text-emerald-400 shrink-0" size={18} />
                <div>
                  <p className="text-xs text-slate-500 uppercase font-bold">
                    Department Routing
                  </p>
                  <p className="text-sm text-slate-200 mt-0.5 font-semibold text-emerald-400">
                    {result.recommendedDepartment}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-500 uppercase font-bold">
                Recommended Actions
              </span>
              <ul className="space-y-2">
                {result.immediateActions.map((action, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2 text-sm text-slate-300"
                  >
                    <CheckCircle2 size={14} className="text-emerald-500" />
                    {action}
                  </li>
                ))}
              </ul>
            </div>

            {/* Fix: Added missing AlertTriangle import */}
            {result.isEmergency && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-center gap-3">
                <AlertTriangle className="text-red-500" />
                <div className="text-xs text-red-200">
                  <span className="font-bold">CRITICAL ALERT:</span> Bed
                  reserved in {result.recommendedDepartment} ICU. Trauma team
                  notified.
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
