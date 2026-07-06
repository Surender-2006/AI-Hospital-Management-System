import React from "react";
import { Heart, Brain, Bone, Eye, Baby, Stethoscope, Syringe, User, MoreVertical } from "lucide-react";

const iconMap = {
  Heart: Heart,
  Brain: Brain,
  Bone: Bone,
  Eye: Eye,
  Baby: Baby,
  Stethoscope: Stethoscope,
  Syringe: Syringe,
  User: User
};

export const SpecialistGrid = ({ specialists }) => (
  <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Stethoscope className="text-blue-400" size={20} />
        Specialist Departments
      </h2>
      <button className="text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded-lg text-slate-300 transition-colors">
        Manage Departments
      </button>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {specialists.map((spec) => {
        const IconComponent = iconMap[spec.icon] || Stethoscope;
        return (
          <div
            key={spec.name}
            className="bg-slate-900 border border-slate-800 rounded-lg p-5 hover:border-slate-600 transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
                <IconComponent size={24} />
              </div>
              <MoreVertical size={16} className="text-slate-600 hover:text-slate-400" />
            </div>
            <h4 className="font-bold text-white text-lg mb-1">{spec.name}</h4>
            <p className="text-sm text-slate-500 mb-4">{spec.description}</p>
            <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400 uppercase">Available Staff</span>
              <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-lg border border-emerald-500/20">
                {spec.count} Active
              </span>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
