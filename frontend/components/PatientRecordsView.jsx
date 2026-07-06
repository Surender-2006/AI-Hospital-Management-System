import React from "react";
import { ClipboardList, Search, Filter, MoreHorizontal } from "lucide-react";

const MOCK_PATIENTS = [
  { id: "P-10024", name: "John Doe", age: 45, gender: "M", diagnosis: "Hypertension", status: "Stable", admitted: "2026-05-01" },
  { id: "P-10025", name: "Jane Smith", age: 32, gender: "F", diagnosis: "Appendicitis", status: "Critical", admitted: "2026-05-04" },
  { id: "P-10026", name: "Robert Johnson", age: 67, gender: "M", diagnosis: "Pneumonia", status: "Fair", admitted: "2026-05-02" },
  { id: "P-10027", name: "Emily Davis", age: 28, gender: "F", diagnosis: "Migraine", status: "Good", admitted: "2026-05-05" },
  { id: "P-10028", name: "Michael Wilson", age: 54, gender: "M", diagnosis: "Type 2 Diabetes", status: "Stable", admitted: "2026-04-28" },
  { id: "P-10029", name: "Sarah Brown", age: 41, gender: "F", diagnosis: "Asthma Exacerbation", status: "Fair", admitted: "2026-05-03" }
];

export const PatientRecordsView = () => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <ClipboardList className="text-blue-400" size={20} />
        Patient Records Database
      </h2>
      <div className="flex gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input type="text" placeholder="Search patients..." className="bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-4 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500 transition-colors" />
        </div>
        <button className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-slate-300 transition-colors">
          <Filter size={16} />
          Filter
        </button>
      </div>
    </div>
    
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-800 text-slate-500 text-sm uppercase">
            <th className="pb-3 px-4 font-semibold">ID</th>
            <th className="pb-3 px-4 font-semibold">Patient Name</th>
            <th className="pb-3 px-4 font-semibold">Age/Gender</th>
            <th className="pb-3 px-4 font-semibold">Diagnosis</th>
            <th className="pb-3 px-4 font-semibold">Status</th>
            <th className="pb-3 px-4 font-semibold">Admitted</th>
            <th className="pb-3 px-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {MOCK_PATIENTS.map((patient) => (
            <tr key={patient.id} className="hover:bg-slate-800/20 transition-colors group">
              <td className="py-4 px-4 text-slate-400 font-mono text-sm">{patient.id}</td>
              <td className="py-4 px-4 font-medium text-slate-200">{patient.name}</td>
              <td className="py-4 px-4 text-slate-400">{patient.age} / {patient.gender}</td>
              <td className="py-4 px-4 text-slate-300">{patient.diagnosis}</td>
              <td className="py-4 px-4">
                <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold ${
                  patient.status === 'Critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                  patient.status === 'Stable' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                  patient.status === 'Fair' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                  'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                }`}>
                  {patient.status}
                </span>
              </td>
              <td className="py-4 px-4 text-slate-400 text-sm">{patient.admitted}</td>
              <td className="py-4 px-4 text-right">
                <button className="text-slate-500 hover:text-slate-300 transition-colors opacity-0 group-hover:opacity-100 p-1">
                  <MoreHorizontal size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
