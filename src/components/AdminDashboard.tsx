import React, { useState, useEffect } from "react";
import { User, LeaveRequest } from "../types";
import { adminService, leaveService } from "../lib/db";
import { Shield, Sparkles, SlidersHorizontal, Search, FileDown, Calendar, Hotel, CheckSquare, AlertCircle, XOctagon, RefreshCw, BarChart3, TrendingUp, Users, ArrowUpRight, ArrowDownRight, UserCheck } from "lucide-react";
import LeaveDetailsModal from "./LeaveDetailsModal";

interface AdminDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export default function AdminDashboard({ currentUser, onLogout }: AdminDashboardProps) {
  const [stats, setStats] = useState<any | null>(null);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [wardens, setWardens] = useState<any[]>([]);

  // Filters state
  const [blockFilter, setBlockFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [fromDateFilter, setFromDateFilter] = useState("");
  const [toDateFilter, setToDateFilter] = useState("");
  const [wardenFilter, setWardenFilter] = useState("");

  // Modal State
  const [selectedLeaveId, setSelectedLeaveId] = useState<string | null>(null);

  // Load wardens list on mount for filter dropdown
  useEffect(() => {
    const fetchWardensList = async () => {
      try {
        const data = await adminService.fetchWardensList();
        setWardens(data);
      } catch (err) {
        console.error("Error fetching wardens. Error:", err);
      }
    };
    fetchWardensList();
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [blockFilter, statusFilter, fromDateFilter, toDateFilter, wardenFilter, searchTerm]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch counter statistics first
      const data = await adminService.fetchAdminDashboardStats();
      setStats(data);

      // Fetch leaves using query filters
      const list = await leaveService.fetchLeaves({
        role: "admin",
        userId: currentUser.id,
        hostelBlock: blockFilter,
        status: statusFilter,
        search: searchTerm,
        fromDate: fromDateFilter,
        toDate: toDateFilter,
        wardenId: wardenFilter
      });
      setLeaves(list);
    } catch (err) {
      console.error("Error fetching admin stats. Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      fetchDashboardData();
    }
  };

  const handleCsvExport = async () => {
    try {
      const csvPayload = await adminService.downloadCSV_Payload();
      const blob = new Blob([csvPayload], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `hostel_leaves_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Csv compile errors", err);
    }
  };

  const resetAllFilters = () => {
    setBlockFilter("all");
    setStatusFilter("all");
    setSearchTerm("");
    setFromDateFilter("");
    setToDateFilter("");
    setWardenFilter("");
    fetchDashboardData();
  };

  return (
    <div className="space-y-6">
      
      {/* College Organization Administration Header */}
      <div className="bg-white rounded-[24px] p-6 md:p-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.02)] relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-slate-100/60 blur-2xl z-0" />

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-650" />
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">Global Administrative Workspace</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Director Control Console
          </h1>
          <div className="flex items-center gap-x-4 pt-1 text-xs text-slate-400 font-mono">
            <span>Admin Operator: <strong className="text-slate-700">{currentUser.name}</strong></span>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleCsvExport}
            className="py-3 px-5 bg-indigo-650 hover:bg-indigo-600 border border-indigo-700 text-white font-display text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5 cursor-pointer"
            id="admin-csv-export-btn"
          >
            <FileDown className="w-4 h-4" /> Download Outing CSV Report
          </button>

          <button
            onClick={onLogout}
            className="py-3 px-5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-display text-xs font-bold rounded-xl transition cursor-pointer"
            id="admin-logout-btn"
          >
            Logout Workspace
          </button>
        </div>
      </div>

      {stats && (
        <>
          {/* Key Metric Bento Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            
            <div className="bento-card flex flex-col justify-between">
              <span className="stat-label">Total Leave Requests</span>
              <div className="mt-2.5">
                <span className="stat-value">{stats.counters.total}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 font-mono flex items-center gap-1">
                <Hotel className="w-3.5 h-3.5 text-slate-400" /> Active Campus Registry
              </p>
            </div>

            <div className="bento-card bg-emerald-50/10 border-emerald-100 hover:border-emerald-200 flex flex-col justify-between">
              <span className="stat-label text-emerald-700">Approved Leaves</span>
              <div className="mt-2.5">
                <span className="stat-value text-emerald-600">{stats.counters.approved}</span>
              </div>
              <p className="text-[10px] text-emerald-600 mt-2 font-mono flex items-center gap-1">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> Issued Gatepasses
              </p>
            </div>

            <div className="bento-card bg-slate-50/60 border-slate-150 flex flex-col justify-between">
              <span className="stat-label text-slate-600">Pending Requests</span>
              <div className="mt-2.5">
                <span className="stat-value text-slate-800">{stats.counters.pending}</span>
              </div>
              <p className="text-[10px] text-indigo-500 mt-2 font-mono flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" /> Awaiting Warden
              </p>
            </div>

            <div className="bento-card bg-red-50/5 border-red-100 hover:border-red-200 flex flex-col justify-between">
              <span className="stat-label text-red-700">Rejected Leaves</span>
              <div className="mt-2.5">
                <span className="stat-value text-red-650">{stats.counters.rejected}</span>
              </div>
              <p className="text-[10px] text-red-500 mt-2 font-mono flex items-center gap-1">
                <XOctagon className="w-3.5 h-3.5 text-red-400" /> Disapproved Proposals
              </p>
            </div>

            <div className="bento-card bg-amber-50/5 border-amber-100 hover:border-amber-200 flex flex-col justify-between col-span-2 lg:col-span-1">
              <span className="stat-label text-amber-700">Currently on Outing</span>
              <div className="mt-2.5">
                <span className="stat-value text-amber-600">
                  {stats.hostels.reduce((acc: number, h: any) => acc + h.onLeave, 0)}
                </span>
              </div>
              <p className="text-[10px] text-amber-600 mt-2 font-mono flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-amber-500" /> Active Out-of-Campus
              </p>
            </div>

          </div>

          {/* Occupancy and block wise usage analytics (Bento Layout) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Occupancy Trends Graph (SVG Visualizer) */}
            <div className="bento-card">
              <div className="flex justify-between items-center border-b pb-3 mb-4">
                <div>
                  <h3 className="text-sm font-display font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-emerald-500" /> Hostel Occupancy Forecast Trends
                  </h3>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Real-time daily occupancy projection based on approved leaves.</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                    Capacity: {stats.hostels.reduce((acc: number, h: any) => acc + h.capacity, 0)} Beds
                  </span>
                </div>
              </div>

              {/* Responsive SVG Occupancy chart */}
              <div className="relative h-48 w-full mt-4 select-none">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-b border-l border-slate-100">
                  {[100, 75, 50, 25, 0].map((v) => (
                    <div key={v} className="w-full border-t border-slate-50 flex justify-between items-center pr-2 py-1">
                      <span className="text-[8px] font-mono text-slate-300">{v}% Occupancy</span>
                    </div>
                  ))}
                </div>

                {/* SVG Lines & Bars */}
                <svg className="w-full h-full pt-2" viewBox="0 0 500 150">
                  {/* Grid Lines */}
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((idx) => (
                    <line
                      key={idx}
                      x1={15 + idx * 47}
                      y1="0"
                      x2={15 + idx * 47}
                      y2="150"
                      stroke="#f8fafc"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Polyline Path projection */}
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    points={stats.occupancyTrends.map((t: any, idx: number) => {
                      const x = 15 + idx * 47;
                      // scale 100% to 150px height
                      const y = 150 - (t.occupancyRate / 100) * 130 - 10;
                      return `${x},${y}`;
                    }).join(" ")}
                  />

                  {/* Circles indicating points */}
                  {stats.occupancyTrends.map((t: any, idx: number) => {
                    const x = 15 + idx * 47;
                    const y = 150 - (t.occupancyRate / 100) * 130 - 10;
                    return (
                      <g key={idx}>
                        <circle
                          cx={x}
                          cy={y}
                          r="5"
                          fill="#ffffff"
                          stroke="#10b981"
                          strokeWidth="2.5"
                        />
                        <text
                          x={x}
                          y={y - 10}
                          textAnchor="middle"
                          className="text-[9px] font-mono font-bold fill-indigo-900"
                        >
                          {t.occupancyRate}%
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Labels */}
              <div className="flex justify-between items-center text-[9px] font-mono text-slate-400 mt-3 pt-2 border-t px-2 uppercase">
                {stats.occupancyTrends.map((t: any, idx: number) => (
                  <span key={idx} className={idx === 5 ? "text-slate-900 font-bold" : ""}>
                    {t.label} {idx === 5 ? "(Today)" : ""}
                  </span>
                ))}
              </div>
            </div>

            {/* Hostel block status and leave percentages */}
            <div className="bento-card">
              <h3 className="text-sm font-display font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Hotel className="w-4 h-4 text-indigo-550" /> Hostel Block Occupancy Registry
              </h3>
              
              <div className="space-y-4">
                {stats.hostels.map((hostel: any) => {
                  const currentOccupancyPercent = Math.round((hostel.occupied / hostel.capacity) * 100);
                  const onLeaveBlockPercent = Math.round((hostel.onLeave / hostel.capacity) * 100);
                  return (
                    <div key={hostel.block} className="space-y-1.5 select-none bg-slate-50/50 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition">
                      <div className="flex justify-between items-start text-xs">
                        <div>
                          <span className="font-bold text-slate-800">{hostel.block}</span>
                          <span className="ml-2 px-1.5 py-0.5 bg-indigo-50 border border-indigo-100/80 text-indigo-700 text-[9.5px] font-mono rounded font-bold">
                            {hostel.percentage.toFixed(1)}% leave share
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono text-right">
                          {hostel.onLeave} On Leave ({onLeaveBlockPercent}%) &middot; {hostel.occupied} In-Block ({currentOccupancyPercent}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                        {/* Occupied portion in teal, leave portion in amber */}
                        <div className="bg-teal-500 h-full transition-all" style={{ width: `${currentOccupancyPercent}%` }} title={`Occupied ${currentOccupancyPercent}%`} />
                        <div className="bg-amber-400 h-full transition-all" style={{ width: `${onLeaveBlockPercent}%` }} title={`Approved Outings ${onLeaveBlockPercent}%`} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-mono text-slate-500 pt-5 mt-4 border-t uppercase">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-teal-500 rounded-sm" /> Present in Block</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-400 rounded-sm" /> Approved Leave Outing</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-slate-200 rounded-sm" /> Vacant Slots</span>
              </div>
            </div>

          </div>
        </>
      )}

      {/* ADMIN ALL LEAVES CONTROL TABLE AND FILTERS */}
      <div className="bento-card !p-0 overflow-hidden">
        
        {/* Header toolbar */}
        <div className="px-6 py-5 border-b border-slate-200/60 bg-slate-50/20 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 leading-tight">Search & Multiple Filter Leave Database</h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Query student profiles, blocks, Warden reviews, dates, and statuses dynamically.</p>
            </div>

            {/* Reset helper */}
            <button
              onClick={resetAllFilters}
              className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
              id="reset-filters-btn"
            >
              Reset All Filters
            </button>
          </div>

          {/* Dynamic multi inputs filter row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            {/* Find name */}
            <div className="relative col-span-1 lg:col-span-2">
              <input
                type="text"
                placeholder="Search by student name or roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyPress}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 outline-none"
                id="admin-search-input"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {/* Find block */}
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
              id="admin-block-select"
            >
              <option value="all">Every Hostel Block</option>
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
              <option value="Block C">Block C</option>
              <option value="Block D">Block D</option>
            </select>

            {/* Find status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
              id="admin-status-select"
            >
              <option value="all">Every Leave Status</option>
              <option value="pending">Pending Warden</option>
              <option value="in_review">In Review Process</option>
              <option value="approved">Approved Leaves</option>
              <option value="rejected">Rejected Leaves</option>
              <option value="cancelled">Cancelled Requests</option>
            </select>

            {/* Date range from */}
            <div>
              <label className="block text-[9px] font-mono text-slate-400 mb-1 uppercase">Date Range From</label>
              <input
                type="date"
                value={fromDateFilter}
                onChange={(e) => setFromDateFilter(e.target.value)}
                className="w-full py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
                id="admin-fromdate-input"
              />
            </div>

            {/* Date range to */}
            <div>
              <label className="block text-[9px] font-mono text-slate-400 mb-1 uppercase">Date Range To</label>
              <input
                type="date"
                value={toDateFilter}
                onChange={(e) => setToDateFilter(e.target.value)}
                className="w-full py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
                id="admin-todate-input"
              />
            </div>

            {/* Find warden */}
            <div className="col-span-1 lg:col-span-2">
              <label className="block text-[9px] font-mono text-slate-400 mb-1 uppercase">Filter Assisting Warden ID</label>
              <select
                value={wardenFilter}
                onChange={(e) => setWardenFilter(e.target.value)}
                className="w-full py-1 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none animate-fade-in"
                id="admin-warden-select"
              >
                <option value="">All Reviewing Wardens</option>
                {wardens.map((w: any) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.hostelBlock || "All Blocks"})
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Database List Table */}
        <div className="p-6">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-slate-900 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400 font-mono">Syncing system database logs...</span>
            </div>
          ) : leaves.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 tracking-wider uppercase text-[10px] font-semibold">
                    <th className="py-3 px-3">Leave ID</th>
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">Hostel</th>
                    <th className="py-3 px-3">Itinerary Date Range</th>
                    <th className="py-3 px-3">Duration</th>
                    <th className="py-3 px-3">Responsible Warden</th>
                    <th className="py-3 px-3">Status Badge</th>
                    <th className="py-3 px-3 text-right">Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {leaves.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-mono font-bold text-slate-450">{l.id}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{l.studentName}</div>
                        <div className="text-[10px] font-mono text-slate-400 uppercase">{l.rollNumber}</div>
                      </td>
                      <td className="py-3 px-3 font-medium">{l.hostelBlock}</td>
                      <td className="py-3 px-3">
                        <div>{l.fromDate} to {l.toDate}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[150px] italic">"{l.leaveReason}"</div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">{l.durationDays} Days</td>
                      <td className="py-3 px-3">
                        {l.reviewedBy ? (
                          <span className="font-semibold text-slate-800">{l.reviewedBy}</span>
                        ) : (
                          <span className="text-slate-400 font-mono italic">Awaiting Setup</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`status-pill text-[10.5px] font-mono leading-none ${
                          l.status === "approved" ? "status-approved" :
                          l.status === "rejected" ? "status-rejected" :
                          l.status === "in_review" ? "status-in-review" :
                          l.status === "cancelled" ? "status-cancelled" :
                          "status-pending"
                        }`}>
                          {l.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => setSelectedLeaveId(l.id)}
                          className="py-1 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-[11px] font-semibold transition"
                          id={`admin-btn-view-${l.id}`}
                        >
                          View Audit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl">
              <span className="text-xs font-mono text-slate-405">Zero global leave requests found matching the current database filters.</span>
            </div>
          )}
        </div>
      </div>

      {stats && stats.studentFrequency && (
        <div className="bento-card md:max-w-md">
          <h3 className="text-sm font-display font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5 animate-pulse">
            <Users className="w-4 h-4 text-indigo-550 animate-bounce" /> Outing Frequency Leaderboard
          </h3>
          <p className="text-[10px] text-slate-400 font-mono mb-4 leading-relaxed">Top students submitting outing requests on campus.</p>
          
          <div className="space-y-3 font-sans">
            {stats.studentFrequency.map((stu: any) => (
              <div key={stu.roll} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-150">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{stu.name}</h4>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">{stu.roll}</span>
                </div>
                <div className="text-right select-none">
                  <span className="text-xs font-mono font-bold text-slate-700 block">{stu.total} Submissions</span>
                  <span className="text-[10px] font-mono text-emerald-600 block">{stu.approved} Approved</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal audit viewer */}
      {selectedLeaveId && (
        <LeaveDetailsModal
          leaveId={selectedLeaveId}
          currentUser={currentUser}
          onClose={() => setSelectedLeaveId(null)}
          onLeaveUpdated={() => fetchDashboardData()}
        />
      )}

    </div>
  );
}
