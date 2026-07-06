import React, { useState, useEffect, useCallback } from "react";
import {
  Building,
  LayoutDashboard,
  Settings,
  LogOut,
  Bell,
  User,
  LogIn,
  Stethoscope,
  Heart,
  Users,
  ClipboardList,
  Briefcase,
  Star,
  Mail,
  Lock,
} from "lucide-react";
import { Severity } from "./types";
import { LiveMetrics, OperationalFeed } from "./components/ControlPanel";
import { DoctorGrid } from "./components/DoctorGrid";
import { NurseGrid } from "./components/NurseGrid";
import { SpecialistGrid } from "./components/SpecialistGrid";
import { AlertsView } from "./components/AlertsView";
import { PatientRecordsView } from "./components/PatientRecordsView";
import { SystemConfigView } from "./components/SystemConfigView";
import { EmergencyModule } from "./components/EmergencyModule";
import { HospitalSearchBar } from "./components/HospitalSearch";
import { RealisticBedGrid } from "./components/RealisticBedGrid";
import { fetchBedData } from "./services/hospitalService";
import { login, register, logout, restoreAuth } from "./services/authService";

// Complete data arrays
const INITIAL_DOCTORS = [
  {
    id: "1",
    name: "Dr. Sarah Chen",
    specialty: "Neurology",
    status: "In Surgery",
    workload: 85,
    performanceScore: 9.8,
    assignedPatients: 4,
  },
  {
    id: "2",
    name: "Dr. James Wilson",
    specialty: "Cardiology",
    status: "Available",
    workload: 30,
    performanceScore: 9.2,
    assignedPatients: 2,
  },
  {
    id: "3",
    name: "Dr. Elena Rodriguez",
    specialty: "Trauma Surgery",
    status: "Emergency",
    workload: 95,
    performanceScore: 9.9,
    assignedPatients: 1,
  },
  {
    id: "4",
    name: "Dr. Michael Chang",
    specialty: "General Practice",
    status: "Available",
    workload: 45,
    performanceScore: 8.5,
    assignedPatients: 6,
  },
  {
    id: "5",
    name: "Dr. Lisa Thompson",
    specialty: "Pediatrics",
    status: "On Break",
    workload: 10,
    performanceScore: 9.4,
    assignedPatients: 0,
  },
  {
    id: "6",
    name: "Dr. Robert Blake",
    specialty: "Pulmonology",
    status: "Available",
    workload: 65,
    performanceScore: 8.9,
    assignedPatients: 5,
  },
  {
    id: "7",
    name: "Dr. Priya Sharma",
    specialty: "Cardiology",
    status: "Available",
    workload: 55,
    performanceScore: 9.5,
    assignedPatients: 3,
  },
  {
    id: "8",
    name: "Dr. Amit Kumar",
    specialty: "Orthopedics",
    status: "In Surgery",
    workload: 80,
    performanceScore: 9.1,
    assignedPatients: 2,
  },
  {
    id: "9",
    name: "Dr. Emily Johnson",
    specialty: "Dermatology",
    status: "Available",
    workload: 25,
    performanceScore: 9.3,
    assignedPatients: 1,
  },
  {
    id: "10",
    name: "Dr. Rajesh Gupta",
    specialty: "Gastroenterology",
    status: "Available",
    workload: 40,
    performanceScore: 8.8,
    assignedPatients: 4,
  },
  {
    id: "11",
    name: "Dr. Maria Garcia",
    specialty: "Oncology",
    status: "Emergency",
    workload: 90,
    performanceScore: 9.7,
    assignedPatients: 3,
  },
  {
    id: "12",
    name: "Dr. David Kim",
    specialty: "Urology",
    status: "Available",
    workload: 35,
    performanceScore: 8.6,
    assignedPatients: 2,
  }
];

const INITIAL_NURSES = [
  {
    id: "1",
    name: "Nurse Jennifer Adams",
    department: "ICU",
    status: "On Duty",
    patients: 4,
  },
  {
    id: "2",
    name: "Nurse Michael Brown",
    department: "Emergency",
    status: "On Duty",
    patients: 6,
  },
  {
    id: "3",
    name: "Nurse Sarah Davis",
    department: "Cardiology",
    status: "On Duty",
    patients: 5,
  },
  {
    id: "4",
    name: "Nurse Robert Miller",
    department: "Pediatrics",
    status: "On Duty",
    patients: 3,
  },
  {
    id: "5",
    name: "Nurse Lisa Wilson",
    department: "General",
    status: "On Break",
    patients: 0,
  },
  {
    id: "6",
    name: "Nurse David Taylor",
    department: "Neurology",
    status: "On Duty",
    patients: 4,
  },
  {
    id: "7",
    name: "Nurse Amanda White",
    department: "ICU",
    status: "On Duty",
    patients: 3,
  },
  {
    id: "8",
    name: "Nurse Christopher Lee",
    department: "Emergency",
    status: "On Duty",
    patients: 5,
  }
];

const SPECIALISTS = [
  {
    name: "Cardiology",
    icon: "Heart",
    count: 8,
    description: "Heart & Cardiovascular",
  },
  {
    name: "Neurology",
    icon: "Brain",
    count: 5,
    description: "Brain & Nervous System",
  },
  {
    name: "Orthopedics",
    icon: "Bone",
    count: 6,
    description: "Bones & Joints",
  },
  { name: "Ophthalmology", icon: "Eye", count: 4, description: "Eye Care" },
  {
    name: "Pediatrics",
    icon: "Baby",
    count: 7,
    description: "Child Healthcare",
  },
  {
    name: "General Medicine",
    icon: "Stethoscope",
    count: 12,
    description: "Internal Medicine",
  },
  {
    name: "Pulmonology",
    icon: "Syringe",
    count: 5,
    description: "Lung & Respiratory",
  },
  { name: "Dermatology", icon: "User", count: 3, description: "Skin Care" }
];

const INITIAL_BEDS = [
  { type: "ICU", total: 24, occupied: 21 },
  { type: "Oxygen", total: 50, occupied: 42 },
  { type: "General", total: 120, occupied: 95 },
  { type: "Emergency", total: 15, occupied: 12 },
];

export default function App() {
  const [stats, setStats] = useState({
    loadLevel: 72,
    waitingCount: 18,
    avgWaitTime: 24,
    doctorsActive: 14,
  });

  const [doctors, setDoctors] = useState(INITIAL_DOCTORS);
  const [beds, setBeds] = useState(INITIAL_BEDS);
  const [logs, setLogs] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [activeView, setActiveView] = useState("overview");
  const [selectedBedType, setSelectedBedType] = useState(null);
  const [nurses] = useState(INITIAL_NURSES);
  const [selectedNurse, setSelectedNurse] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // Auth states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('');

  // Restore auth
  useEffect(() => {
    const { token, user: storedUser } = restoreAuth();
    if (token && storedUser) {
      setIsAuthenticated(true);
      setUser(storedUser);
    }
  }, []);

  // Live data simulations
  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        loadLevel: Math.max(0, Math.min(100, prev.loadLevel + (Math.random() * 4 - 2))),
        waitingCount: Math.max(0, prev.waitingCount + (Math.random() > 0.6 ? 1 : -1)),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        if (selectedHospital?.id) {
          const response = await fetchBedData(selectedHospital.id);
          if (response.success && response.data?.beds) setBeds(response.data.beds);
        } else {
          setBeds((prev) => prev.map((bed) => {
            const randomChange = Math.random() > 0.5 ? 1 : -1;
            const newOccupied = Math.max(0, Math.min(bed.total, bed.occupied + randomChange));
            return { ...bed, occupied: newOccupied };
          }));
        }
      } catch (error) {
        console.error("Error fetching bed data:", error);
      }
    }, 120000);
    return () => clearInterval(interval);
  }, [selectedHospital?.id]);

  const addLog = useCallback((event, type) => {
    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      event,
      type,
    };
    setLogs((prev) => [newLog, ...prev.slice(0, 49)]);
  }, []);

  useEffect(() => {
    addLog("Central Control System Initialized", "SUCCESS");
    addLog("Night Shift Transition Complete", "INFO");
    addLog("Network connection established with AI module", "INFO");
  }, [addLog]);

  const handleCaseCreated = useCallback((newCase) => {
    addLog(`Emergency case created: ${newCase.patientName || 'Unknown Patient'}`, "ALERT");
  }, [addLog]);

  // Auth handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await login(email, password);
      if (result.success) {
        setIsAuthenticated(true);
        setUser(result.user);
        setShowAuthModal(false);
        setEmail('');
        setPassword('');
        addLog(`User logged in: ${result.user.email}`, "INFO");
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (err) {
      setError('Server error. Ensure backend running on port 5000.');
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await register({
        email,
        password,
        firstName,
        lastName,
        role,
      });
      if (result.success) {
        setIsAuthenticated(true);
        setUser(result.user);
        setShowAuthModal(false);
        addLog(`New user registered: ${result.user.email}`, "SUCCESS");
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError('Server error. Ensure backend running on port 5000.');
    }
    setLoading(false);
  };

  const handleLogout = () => {
    logout();
    setIsAuthenticated(false);
    setUser(null);
    addLog("User logged out", "INFO");
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setRole('');
  };

  // Login gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-blue-950 flex items-center justify-center p-8">
        <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-3xl p-12 max-w-md w-full shadow-2xl">
          <div className="text-center mb-12">
            <div className="bg-blue-600 p-5 rounded-2xl inline-flex mb-6 mx-auto">
              <Building size={56} className="text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 via-blue-300 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight">
              AuraGuard
            </h1>
            <p className="text-xl text-slate-300 mb-8 max-w-md mx-auto leading-relaxed">
              Smart Hospital Control Tower
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold px-10 py-5 rounded-2xl text-lg transition-all shadow-2xl hover:shadow-3xl mx-auto transform hover:-translate-y-1"
            >
              <LogIn size={24} />
              Enter Dashboard
            </button>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8">
            <h3 className="text-lg font-bold text-slate-200 mb-4 text-center">Quick Demo</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-xl">
                <Mail className="text-blue-400 w-5 h-5 flex-shrink-0" />
                <span className="font-mono">admin@auraguard.com</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-xl">
                <Lock className="text-emerald-400 w-5 h-5 flex-shrink-0" />
                <span className="font-mono">admin123</span>
              </div>
            </div>
          </div>
        </div>

        {showAuthModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-6">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl p-10 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-start mb-8">
                <div className="flex items-center gap-4">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl shadow-lg">
                    <User size={36} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-1">
                      {isLoginMode ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p className="text-slate-400">
                      {isLoginMode ? 'Sign in to continue' : 'Join AuraGuard'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAuthModal(false)}
                  className="p-2 -m-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                >
                  ×
                </button>
              </div>

              {error && (
                <div className="bg-red-900/20 border border-red-500/50 rounded-2xl p-4 mb-6 backdrop-blur-sm">
                  <p className="text-red-200 font-medium">{error}</p>
                </div>
              )}

              <form onSubmit={isLoginMode ? handleLogin : handleRegister} className="space-y-6">
                {!isLoginMode && (
                  <>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-3">
                        First Name *
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-slate-500 rounded-2xl px-5 py-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-sm"
                        placeholder="John"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-300 mb-3">
                        Last Name *
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-slate-500 rounded-2xl px-5 py-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-sm"
                        placeholder="Doe"
                      />
                    </div>
                  </>
                )}
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-slate-500 rounded-2xl px-5 py-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-sm"
                    placeholder="user@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-300 mb-3">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-slate-500 rounded-2xl px-5 py-4 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-sm"
                    placeholder="••••••••"
                  />
                </div>
                {!isLoginMode && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-300 mb-3">
                      Role *
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-slate-800/50 border border-slate-600/50 hover:border-slate-500 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all backdrop-blur-sm"
                    >
                      <option value="">Select your role</option>
                      <option value="ADMIN">Admin</option>
                      <option value="DOCTOR">Doctor</option>
                      <option value="NURSE">Nurse</option>
                      <option value="STAFF">Staff</option>
                    </select>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 disabled:from-slate-600 disabled:to-slate-700 text-white font-bold py-5 rounded-2xl text-lg shadow-2xl hover:shadow-3xl disabled:cursor-not-allowed disabled:shadow-none transform hover:-translate-y-1 transition-all duration-200"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing in...
                    </span>
                  ) : isLoginMode ? 'Sign In' : 'Create Account'}
                </button>
              </form>

              <div className="mt-10 pt-8 border-t border-slate-700 text-center">
                <button
                  type="button"
                  onClick={toggleMode}
                  className="group inline-flex items-center gap-2 text-slate-400 hover:text-blue-400 font-semibold transition-all duration-200"
                >
                  {isLoginMode 
                    ? (
                      <>
                        Don't have account? <span className="text-blue-400 group-hover:underline">Create one</span>
                      </>
                    ) 
                    : (
                      <>
                        Already have account? <span className="text-blue-400 group-hover:underline">Sign in</span>
                      </>
                    )
                  }
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Protected dashboard (original content)
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/30 flex flex-col shrink-0 hidden lg:flex">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Building size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">AuraGuard</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
              Medical Command
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-4">
          <SidebarItem icon={<LayoutDashboard size={20} />} label="Overview" active={activeView === "overview"} onClick={() => setActiveView("overview")} />
          <SidebarItem icon={<Stethoscope size={20} />} label="Doctors" active={activeView === "doctors"} onClick={() => setActiveView("doctors")} />
          <SidebarItem icon={<Users size={20} />} label="Nurses" active={activeView === "nurses"} onClick={() => setActiveView("nurses")} />
          <SidebarItem icon={<Briefcase size={20} />} label="Specialists" active={activeView === "specialists"} onClick={() => setActiveView("specialists")} />
          <SidebarItem icon={<Bell size={20} />} label="Alerts" count={3} active={activeView === "alerts"} onClick={() => setActiveView("alerts")} />
          <SidebarItem icon={<ClipboardList size={20} />} label="Patient Records" active={activeView === "diagnostics"} onClick={() => setActiveView("diagnostics")} />
          <SidebarItem icon={<Settings size={20} />} label="System Config" active={activeView === "config"} onClick={() => setActiveView("config")} />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={handleLogout} className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full px-4 py-2 rounded-lg hover:bg-slate-800">
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-[#020617] relative">
        <header className="sticky top-0 z-10 bg-[#020617]/80 backdrop-blur-md border-b border-slate-800 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight">System Dashboard</h2>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Live Operation</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:block">
              <HospitalSearchBar
                onSelectHospital={(hospital) => {
                  setSelectedHospital(hospital);
                  addLog(`Hospital Search: ${hospital.name}`, "INFO");
                }}
                placeholder="Search hospitals nearby..."
              />
            </div>
            <div className="relative">
              <div className="flex items-center gap-3 border-l border-slate-800 pl-6 cursor-pointer hover:bg-slate-800/50 p-2 rounded-lg transition-colors" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-blue-400 hover:text-blue-300">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-[10px] text-slate-500">{user?.role}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-800 border-2 border-blue-600 flex items-center justify-center text-blue-400 font-bold">
                  {(user?.firstName?.charAt(0) || 'U').toUpperCase()}
                </div>
              </div>

              {showProfileMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-800 bg-slate-800/30">
                    <p className="font-bold text-white">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <button onClick={() => { setActiveView("admin"); setShowProfileMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2">
                      <User size={16} /> My Profile
                    </button>
                    <button onClick={() => { setActiveView("config"); setShowProfileMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2">
                      <Settings size={16} /> Settings
                    </button>
                  </div>
                  <div className="p-2 border-t border-slate-800">
                    <button onClick={() => { handleLogout(); setShowProfileMenu(false); }} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-2">
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
          {activeView === "overview" && (
            <>
              <div className="dashboard-grid">
                <div className="space-y-6">
                  <LiveMetrics stats={stats} onMetricClick={setSelectedMetric} />
                  <DoctorGrid doctors={doctors} onSelectDoctor={setSelectedDoctor} />
                </div>
                <div className="space-y-6">
                  <EmergencyModule onCaseCreated={handleCaseCreated} />
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                  <RealisticBedGrid beds={beds} onBedClick={(bedType) => {
                    setSelectedBedType(bedType);
                    setActiveView("bed-details");
                  }} />
                </div>
                <div className="lg:col-span-2 h-[400px]">
                  <OperationalFeed logs={logs} />
                </div>
              </div>
            </>
          )}

          {activeView === "doctors" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Doctors Directory</h2>
              <DoctorGrid doctors={doctors} onSelectDoctor={setSelectedDoctor} />
            </div>
          )}

          {activeView === "nurses" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Nursing Staff</h2>
              <NurseGrid nurses={nurses} onSelectNurse={setSelectedNurse} />
            </div>
          )}

          {activeView === "specialists" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Specialist Departments</h2>
              <SpecialistGrid specialists={SPECIALISTS} />
            </div>
          )}

          {activeView === "alerts" && (
            <div className="space-y-6">
              <AlertsView logs={logs} />
            </div>
          )}

          {activeView === "diagnostics" && (
            <div className="space-y-6">
              <PatientRecordsView />
            </div>
          )}

          {activeView === "config" && (
            <div className="space-y-6">
              <SystemConfigView />
            </div>
          )}

          {/* Placeholder for other views */}
          {["admin", "bed-details"].includes(activeView) && (
            <div className="flex flex-col items-center justify-center py-20 border border-dashed border-slate-700 rounded-2xl bg-slate-900/20">
              <h2 className="text-2xl font-bold text-slate-300 capitalize mb-2">
                {activeView.replace('-', ' ')} Module
              </h2>
              <p className="text-slate-500 mb-6 text-center max-w-md">
                This section of the control tower is currently being integrated or is under development.
              </p>
              <button 
                onClick={() => setActiveView("overview")}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors shadow-lg shadow-blue-500/20"
              >
                Return to Overview
              </button>
            </div>
          )}
        </div>

        {/* Doctor Modal */}
        {selectedDoctor && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative animate-in zoom-in duration-200">
              <button 
                onClick={() => setSelectedDoctor(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full p-2 transition-colors z-10"
              >
                ×
              </button>
              <div className="p-8 text-center border-b border-slate-800 bg-gradient-to-b from-blue-900/20 to-slate-900 relative">
                <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-blue-500 mx-auto flex items-center justify-center text-blue-400 mb-4 shadow-lg shadow-blue-500/20">
                  <User size={48} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{selectedDoctor.name}</h2>
                <p className="text-blue-400 font-medium mb-4">{selectedDoctor.specialty}</p>
                <div className="inline-flex items-center gap-2 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    selectedDoctor.status === "Available" ? "bg-emerald-500 animate-pulse" :
                    selectedDoctor.status === "Emergency" ? "bg-red-500 glow-red" :
                    selectedDoctor.status === "In Surgery" ? "bg-blue-500" : "bg-slate-500"
                  }`} />
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{selectedDoctor.status}</span>
                </div>
              </div>
              <div className="p-6 bg-slate-900/50">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/50 hover:border-emerald-500/30 transition-colors">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Performance</p>
                    <p className="text-3xl font-black text-emerald-400">{selectedDoctor.performanceScore}<span className="text-sm font-medium text-slate-500">/10</span></p>
                  </div>
                  <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/50 hover:border-blue-500/30 transition-colors">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Workload</p>
                    <p className="text-3xl font-black text-blue-400">{selectedDoctor.workload}<span className="text-sm font-medium text-slate-500">%</span></p>
                  </div>
                </div>
                <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/50 flex justify-between items-center hover:border-slate-600 transition-colors">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Assigned Patients</p>
                    <p className="text-2xl font-black text-white">{selectedDoctor.assignedPatients}</p>
                  </div>
                  <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-semibold shadow-lg shadow-blue-500/20 text-sm">
                    Reassign
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Nurse Modal */}
        {selectedNurse && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative animate-in zoom-in duration-200">
              <button 
                onClick={() => setSelectedNurse(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full p-2 transition-colors z-10"
              >
                ×
              </button>
              <div className="p-8 text-center border-b border-slate-800 bg-gradient-to-b from-blue-900/20 to-slate-900 relative">
                <div className="w-24 h-24 rounded-full bg-slate-800 border-4 border-blue-500 mx-auto flex items-center justify-center text-blue-400 mb-4 shadow-lg shadow-blue-500/20">
                  <User size={48} />
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{selectedNurse.name}</h2>
                <p className="text-blue-400 font-medium mb-4">{selectedNurse.department} Department</p>
                <div className="inline-flex items-center gap-2 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700">
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    selectedNurse.status === "On Duty" ? "bg-emerald-500 animate-pulse" : "bg-slate-500"
                  }`} />
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{selectedNurse.status}</span>
                </div>
              </div>
              <div className="p-6 bg-slate-900/50">
                <div className="bg-slate-800/80 rounded-2xl p-5 border border-slate-700/50 flex justify-between items-center hover:border-slate-600 transition-colors">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Current Patient Load</p>
                    <p className="text-3xl font-black text-white">{selectedNurse.patients}</p>
                  </div>
                  <button className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-semibold shadow-lg shadow-blue-500/20 text-sm">
                    Manage Load
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false, count = 0, onClick }) {
  return (
    <div onClick={onClick} className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all ${active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}>
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium">{label}</span>
      </div>
      {count > 0 && (
        <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {count}
        </span>
      )}
    </div>
  );
}

