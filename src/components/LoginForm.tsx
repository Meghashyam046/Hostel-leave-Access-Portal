import React, { useState } from "react";
import { authService } from "../lib/db";
import { User, UserRole } from "../types";
import { LogIn, UserPlus, Shield, ClipboardList, Home, Sparkles, Mail, CheckCircle, RefreshCw, AlertCircle } from "lucide-react";

interface LoginFormProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  
  // Student registration specific fields
  const [rollNumber, setRollNumber] = useState("");
  const [hostelBlock, setHostelBlock] = useState("Block A");
  const [parentContact, setParentContact] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [destinationAddress, setDestinationAddress] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Email format structural rules validation helper matching backend
  const clientValidateEmail = (emailStr: string): { isValid: boolean; error?: string } => {
    const cleaned = emailStr.trim();
    if (!cleaned) {
      return { isValid: false, error: "Please enter an email address." };
    }
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}$/;
    if (!emailRegex.test(cleaned)) {
      return { isValid: false, error: "Please enter a valid working email address." };
    }
    const parts = cleaned.split("@");
    if (parts.length !== 2) {
      return { isValid: false, error: "Please enter a valid working email address." };
    }
    const domain = parts[1];
    const domainParts = domain.split(".");
    if (domainParts.length < 2) {
      return { isValid: false, error: "Please enter a valid working email address." };
    }
    const tld = domainParts[domainParts.length - 1];
    
    const invalidTlds = ["123", "abc", "fake", "xyz", "local", "test", "temp", "invalid", "example"];
    if (invalidTlds.includes(tld) || invalidTlds.includes(domainParts[0])) {
      return { isValid: false, error: "Please enter a valid working email address." };
    }

    const tldRegex = /^[a-zA-Z]{2,10}$/;
    if (!tldRegex.test(tld)) {
      return { isValid: false, error: "Please enter a valid working email address." };
    }

    const disposableDomains = [
      "mailinator.com", "yopmail.com", "tempmail.com", "temp-mail.org", 
      "guerrillamail.com", "10minutemail.com", "dispostable.com", 
      "getairmail.com", "throwawaymail.com", "sharklasers.com", 
      "trashmail.com", "maildrop.cc", "maildator.com"
    ];
    if (disposableDomains.some(disp => domain.toLowerCase().includes(disp))) {
      return { isValid: false, error: "Disposable and temporary email addresses are blocked." };
    }

    return { isValid: true };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        const emailValidation = clientValidateEmail(email);
        if (!emailValidation.isValid) {
          setError(emailValidation.error || "Please enter a valid working email address.");
          setLoading(false);
          return;
        }
        // Register flow
        const payload: any = {
          username,
          password,
          name,
          email,
          role,
        };

        if (role === "student") {
          payload.rollNumber = rollNumber;
          payload.hostelBlock = hostelBlock;
          payload.parentContact = parentContact;
          payload.emergencyContact = emergencyContact;
          payload.destinationAddress = destinationAddress;
        } else if (role === "warden") {
          payload.hostelBlock = hostelBlock;
        }

        const registeredUser = await authService.signUp(payload);
        
        // Auto login on register
        onLoginSuccess(registeredUser as User);
      } else {
        // Login flow
        const user = await authService.signIn(username, password);
        onLoginSuccess(user as User);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[85vh] rounded-[24px] overflow-hidden bg-white shadow-[0_4px_24px_rgba(0,0,0,0.03)] max-w-5xl mx-auto border border-slate-200/90">
      
      {/* Visual Identity Section */}
      <div className="lg:w-2/5 bg-slate-900 text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-slate-900 to-emerald-950 opacity-90" />
        
        {/* Abstract Background Accents */}
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-teal-500/10 blur-3xl" />

         <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-indigo-600/30 p-2.5 rounded-xl border border-indigo-500/20 shadow-sm">
              <ClipboardList className="w-6 h-6 text-indigo-400" />
            </div>
            <span className="font-display font-bold text-lg tracking-wider text-teal-400 uppercase">H-LMS</span>
          </div>
          
          <h2 className="text-3xl font-display font-bold tracking-tight text-white mb-4 leading-tight">
            Hostel Leave Approval Portal
          </h2>
          <p className="text-slate-300 font-sans text-sm leading-relaxed mb-6">
            Streamlined leave request submissions, instant warden reviews, and real-time occupancy monitoring for smart campus administration.
          </p>
        </div>

        <div className="relative z-10 mt-8 lg:mt-0 bg-white/5 p-4 rounded-xl border border-white/5 shadow-inner select-none">
          <h3 className="text-xs font-mono uppercase tracking-widest text-teal-450 mb-2 flex items-center gap-1.5 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-teal-450" /> System Test Accounts
          </h3>
          <p className="text-[11.5px] text-slate-300 mb-2.5 font-sans leading-relaxed">
            Registered credentials for system validation (password is <code className="font-mono bg-white/10 px-1 py-0.5 rounded text-white font-bold">password</code>):
          </p>
          <ul className="space-y-1.5 text-[11px] font-mono text-slate-400">
            <li>&middot; Student A: <strong className="text-indigo-300">student1</strong> (Block A)</li>
            <li>&middot; Student B: <strong className="text-indigo-300">student2</strong> (Block B)</li>
            <li>&middot; Warden A: <strong className="text-indigo-300">warden A</strong> (Block A)</li>
            <li>&middot; Warden B: <strong className="text-indigo-300">warden B</strong> (Block B)</li>
            <li>&middot; Admin: <strong className="text-emerald-400 font-bold">admin</strong> (Full Controls)</li>
          </ul>
        </div>
      </div>

      {/* Interactive Form Section */}
      <div className="lg:w-3/5 p-8 lg:p-12 flex flex-col justify-center bg-slate-50">
        <div className="max-w-md w-full mx-auto">
          
          {/* Form Tabs */}
          <div className="flex border-b border-slate-200 mb-8 p-1 bg-white rounded-xl shadow-sm">
            <button
              onClick={() => {
                setIsRegister(false);
                setError(null);
              }}
              className={`flex-1 py-2.5 text-sm font-sans font-semibold rounded-lg transition flex items-center justify-center gap-2 ${
                !isRegister 
                  ? "bg-slate-900 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="tab-login"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </button>
            <button
              onClick={() => {
                setIsRegister(true);
                setError(null);
              }}
              className={`flex-1 py-2.5 text-sm font-sans font-semibold rounded-lg transition flex items-center justify-center gap-2 ${
                isRegister 
                  ? "bg-slate-900 text-white shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="tab-register"
            >
              <UserPlus className="w-4 h-4" />
              Register
            </button>
          </div>

          <h1 className="text-2xl font-display font-black tracking-tight text-slate-900 mb-2">
            {isRegister ? "Create Portal Account" : "Access Leave Portal"}
          </h1>
          <p className="text-slate-500 text-sm mb-6">
            {isRegister ? "Fill in your student or warden details below." : "Enter your username and password to proceed."}
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-xl text-sm flex items-start gap-2 animate-fade-in" id="auth-error">
              <span className="font-semibold">Error:</span>
              <span className="flex-1">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Common Fields */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                Username
              </label>
              <input
                type="text"
                required
                placeholder="e.g. janesmith"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition outline-none text-sm placeholder-slate-400 text-slate-800 font-medium"
                id="input-username"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition outline-none text-sm placeholder-slate-400 text-slate-800"
                id="input-password"
              />
            </div>

            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Full Display Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition outline-none text-sm placeholder-slate-400 text-slate-800"
                    id="input-name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. user@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition outline-none text-sm placeholder-slate-400 text-slate-800"
                    id="input-email"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wide">
                    Role Category
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition outline-none text-sm text-slate-800 font-medium"
                    id="input-role"
                  >
                    <option value="student">Student Outing Portal</option>
                    <option value="warden">Hostel Warden </option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                {role === "student" && (
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-4 shadow-inner mt-4">
                    <h3 className="text-xs font-bold text-indigo-600 mb-1 uppercase tracking-wider flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5" /> Outing & Contact Registry
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                          Roll Number
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="BT22CSE099"
                          value={rollNumber}
                          onChange={(e) => setRollNumber(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800 uppercase"
                          id="student-roll"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                          Hostel Block
                        </label>
                        <select
                          value={hostelBlock}
                          onChange={(e) => setHostelBlock(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800"
                          id="student-block"
                        >
                          <option value="Block A">Block A</option>
                          <option value="Block B">Block B</option>
                          <option value="Block C">Block C</option>
                          <option value="Block D">Block D</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                          Parent Mobile
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 9876543210"
                          value={parentContact}
                          onChange={(e) => setParentContact(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800"
                          id="student-parent"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                          Emergency Contact
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="e.g. 9112233445"
                          value={emergencyContact}
                          onChange={(e) => setEmergencyContact(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800"
                          id="student-emergency"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                        Destination Address
                      </label>
                      <textarea
                        required
                        placeholder="House No, Sector, Landmark, City, State, Pincode"
                        value={destinationAddress}
                        onChange={(e) => setDestinationAddress(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800 h-16 resize-none"
                        id="student-address"
                      />
                    </div>
                  </div>
                )}

                {role === "warden" && (
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-3 shadow-inner mt-2">
                    <h3 className="text-xs font-bold text-teal-600 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" /> Authorized Warden Controls
                    </h3>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">
                        Assigned Block Responsibility
                      </label>
                      <select
                        value={hostelBlock}
                        onChange={(e) => setHostelBlock(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-slate-500 text-slate-800"
                        id="warden-block"
                      >
                        <option value="Block A">Block A</option>
                        <option value="Block B">Block B</option>
                        <option value="Block C">Block C</option>
                        <option value="Block D">Block D</option>
                      </select>
                    </div>
                  </div>
                )}

                {role === "admin" && (
                  <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-2 shadow-inner mt-2">
                    <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />  Admin Authority
                    </h3>
                    <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                      Administrative accounts gain full read-only query capabilities, statistics export utilities, real-time occupancy graphs, and student outing leaderboard analytics.
                    </p>
                  </div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-950 text-white font-sans font-semibold py-3 px-4 rounded-xl shadow-md hover:bg-slate-900 active:scale-[0.99] transition disabled:bg-slate-400 mt-6 flex justify-center items-center gap-2"
              id="submit-auth-btn"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  {isRegister ? "Complete Registration" : "Sign In"}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
