import { useState, useEffect } from "react";
import { User } from "./types";
import LoginForm from "./components/LoginForm";
import StudentDashboard from "./components/StudentDashboard";
import WardenDashboard from "./components/WardenDashboard";
import AdminDashboard from "./components/AdminDashboard";
import { ClipboardList, Shield, ShieldAlert, Clock, LogOut } from "lucide-react";
import { authService } from "./lib/db";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  // Check state on load
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const user = await authService.getCurrentSession();
        setCurrentUser(user);
      } catch (err) {
        console.error("Failed to restore session.", err);
      } finally {
        setSessionChecked(true);
      }
    };
    restoreSession();
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = async () => {
    setCurrentUser(null);
    await authService.signOut();
  };

  if (!sessionChecked) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col text-slate-800 antialiased selection:bg-indigo-500 selection:text-white pb-12">
      
      {/* Top Navigation Frame */}
      <header className="bg-white border-b border-slate-200/65 sticky top-0 z-40 shadow-[0_1px_3px_rgba(0,0,0,0.02)] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-sm">
              <ClipboardList className="w-5 h-5 text-teal-400" />
            </div>
            <div>
              <h1 className="text-sm font-display font-bold tracking-tight text-slate-900 uppercase">
                Hostel Leave Portal
              </h1>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest leading-none mt-1">
                Outing & Gatepass Authority
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {currentUser && (
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/50 rounded-xl py-1 px-3 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-800 block leading-tight">{currentUser.name}</span>
                  <span className="text-[9.5px] font-mono font-bold text-slate-400 uppercase tracking-wide inline-flex items-center gap-1">
                    <Shield className="w-3 h-3 text-indigo-500" /> {currentUser.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1 px-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Main Workspace Frame container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 flex-1 w-full">
        {currentUser ? (
          <>
            {currentUser.role === "student" && (
              <StudentDashboard currentUser={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === "warden" && (
              <WardenDashboard currentUser={currentUser} onLogout={handleLogout} />
            )}
            {currentUser.role === "admin" && (
              <AdminDashboard currentUser={currentUser} onLogout={handleLogout} />
            )}
          </>
        ) : (
          <LoginForm onLoginSuccess={handleLoginSuccess} />
        )}
      </main>
      
    </div>
  );
}
