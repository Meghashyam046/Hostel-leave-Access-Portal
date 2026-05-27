import React, { useState, useEffect } from "react";
import { User, LeaveRequest, LeaveStatus } from "../types";
import { leaveService } from "../lib/db";
import { Shield, Sparkles, SlidersHorizontal, Search, CheckCircle2, XCircle, AlertTriangle, BadgeAlert, FileCheck2, Clock, MapPin, Eye, Settings } from "lucide-react";
import LeaveDetailsModal from "./LeaveDetailsModal";

interface WardenDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export default function WardenDashboard({ currentUser, onLogout }: WardenDashboardProps) {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filtering & search
  const [blockFilter, setBlockFilter] = useState<string>(currentUser.hostelBlock || "Block A");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Details Modal
  const [selectedLeaveId, setSelectedLeaveId] = useState<string | null>(null);

  useEffect(() => {
    fetchLeaves();
  }, [blockFilter, statusFilter]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const data = await leaveService.fetchLeaves({
        role: "warden",
        userId: currentUser.id,
        hostelBlock: blockFilter,
        status: statusFilter,
        search: searchTerm
      });
      setLeaves(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      fetchLeaves();
    }
  };

  // Direct status update from dashboard card (Quick Warden Actions)
  const quickUpdateStatus = async (id: string, newStatus: LeaveStatus) => {
    try {
      await leaveService.addLeaveReview(id, {
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        comment: `Status quick-changed to ${newStatus.replace("_", " ")} in review queue.`,
        status: newStatus
      });
      fetchLeaves();
    } catch (err: any) {
      alert(err.message || "Failed to issue quick review action.");
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Warden Admin Responsibility Header */}
      <div className="bg-white rounded-[24px] p-6 md:p-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.02)] relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-teal-50/20 blur-2xl z-0" />

        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-teal-600" />
            <span className="text-xs font-mono font-bold text-teal-600 uppercase tracking-widest">Authorized Hostel Coordinator</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Review Queue: {currentUser.name}
          </h1>
          <div className="flex items-center gap-x-4 pt-1 text-xs text-slate-400 font-mono">
            <span>Responsibility Primary Area: <strong className="text-slate-700 uppercase">{currentUser.hostelBlock || "All Blocks"}</strong></span>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <button
            onClick={onLogout}
            className="py-3 px-5 bg-slate-950 border border-slate-950 text-white font-display text-xs font-bold rounded-xl shadow hover:bg-slate-900 active:scale-[0.98] transition cursor-pointer"
            id="warden-logout-btn"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Wardens Review Grid & Filter Console */}
      <div className="bento-card !p-0 overflow-hidden">
        
        {/* Filter Console Row */}
        <div className="px-6 py-5 border-b border-slate-200/60 bg-slate-50/20 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg font-display font-bold text-slate-900 leading-tight">Incoming Outing Approvals</h2>
              <p className="text-xs text-slate-400 font-sans mt-0.5">Filter leave applications, write comments, track history, and check emergency alerts.</p>
            </div>

            {/* Block responsibility selector switches */}
            <div className="flex bg-slate-100 p-1 rounded-xl w-max">
              {["Block A", "Block B", "Block C", "Block D", "all"].map((b) => (
                <button
                  key={b}
                  onClick={() => setBlockFilter(b)}
                  className={`px-3 py-1 text-xs font-sans font-bold rounded-lg transition ${
                    blockFilter === b ? "bg-white text-slate-950 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                  id={`block-filter-btn-${b}`}
                >
                  {b === "all" ? "All Blocks" : b}
                </button>
              ))}
            </div>
          </div>

          {/* Search, Status Filtering Console */}
          <div className="flex flex-col md:flex-row md:items-center gap-3 pt-2">
            
            {/* Search Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search by student name, roll number, destination..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={handleSearchKeyPress}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-slate-900 outline-none placeholder-slate-400 font-medium text-slate-800"
                id="warden-search-input"
              />
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {/* Run Search Trigger Button */}
            <button
              onClick={fetchLeaves}
              className="py-2 px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 font-sans text-xs font-bold rounded-xl transition cursor-pointer"
              id="run-search-btn"
            >
              Apply Filter
            </button>

            {/* Status Dropdowns */}
            <div className="flex items-center gap-1.5 min-w-[150px]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
                id="warden-status-select"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Warden</option>
                <option value="in_review">In Review Process</option>
                <option value="approved">Approved Leaves</option>
                <option value="rejected">Rejected Leaves</option>
                <option value="cancelled">Cancelled Requests</option>
              </select>
            </div>
          </div>
        </div>

        {/* Requests Render List */}
        <div className="p-6">
          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400 font-mono">Updating warden review registries...</span>
            </div>
          ) : leaves.length > 0 ? (
            <div className="space-y-4">
              {leaves.map((l) => (
                <div
                  key={l.id}
                  className={`p-5 rounded-2xl border transition hover:shadow-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 ${
                    l.emergencyAlert ? "border-red-200 bg-red-50/5" :
                    l.status === "pending" ? "border-amber-100 bg-amber-50/5" : "border-slate-200 bg-white"
                  }`}
                  id={`review-card-${l.id}`}
                >
                  
                  {/* Student description and itinerary information */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center flex-wrap gap-2.5">
                      <span className="px-2 py-0.5 bg-slate-100 border text-slate-600 font-mono text-[9px] rounded-md font-bold uppercase">
                        {l.id}
                      </span>
                      <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-[9px] rounded-md font-bold uppercase">
                        {l.hostelBlock}
                      </span>
                      {l.emergencyAlert && (
                        <span className="px-2 py-0.5 bg-red-600 text-white font-mono text-[9px] rounded-md font-extrabold uppercase animate-pulse flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Emergency Outing Alert
                        </span>
                      )}
                      
                      {/* Status badge representing state */}
                      <span className={`status-pill text-[10px] font-mono leading-none ${
                        l.status === "approved" ? "status-approved" :
                        l.status === "rejected" ? "status-rejected" :
                        l.status === "in_review" ? "status-in-review" :
                        l.status === "cancelled" ? "status-cancelled" :
                        "status-pending"
                      }`}>
                        {l.status.replace("_", " ")}
                      </span>
                    </div>

                    <div className="pt-1 select-none">
                      <strong className="text-base text-slate-900 font-sans tracking-tight">{l.studentName}</strong>
                      <span className="text-slate-400 font-mono text-xs ml-2 uppercase">({l.rollNumber})</span>
                    </div>

                    <p className="text-xs text-slate-700 font-sans italic">
                      Reason: "{l.leaveReason}"
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1 text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>Dates: <strong>{l.fromDate} to {l.toDate}</strong> ({l.durationDays} Days)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="truncate max-w-[200px]" title={l.destinationAddress}>To: {l.destinationAddress}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-slate-400" />
                        <span>Parent Contact: {l.parentContact}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center gap-2 border-t lg:border-t-0 pt-4 lg:pt-0">
                    
                    {/* View timeline with detailed commentary history */}
                    <button
                      onClick={() => setSelectedLeaveId(l.id)}
                      className="py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-250 font-sans text-xs font-bold text-slate-800 rounded-xl transition inline-flex items-center gap-1"
                      id={`btn-view-${l.id}`}
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" /> Timeline Decisions
                    </button>

                    {/* Quick Warden controls directly on table row */}
                    {l.status !== "approved" && (
                      <button
                        onClick={() => quickUpdateStatus(l.id, "approved")}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-bold rounded-xl shadow transition"
                        id={`btn-approve-${l.id}`}
                      >
                        Approve
                      </button>
                    )}

                    {l.status !== "rejected" && (
                      <button
                        onClick={() => quickUpdateStatus(l.id, "rejected")}
                        className="py-1.5 px-3 bg-red-650 hover:bg-red-500 text-white font-sans text-xs font-bold rounded-xl shadow transition"
                        id={`btn-reject-${l.id}`}
                      >
                        Reject
                      </button>
                    )}
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-slate-200 rounded-3xl">
              <span className="text-xs font-mono text-slate-400">No student leave requests waiting in review queue under this block filter.</span>
            </div>
          )}
        </div>

      </div>

      {/* Details timeline and comprehensive audit logs modal */}
      {selectedLeaveId && (
        <LeaveDetailsModal
          leaveId={selectedLeaveId}
          currentUser={currentUser}
          onClose={() => setSelectedLeaveId(null)}
          onLeaveUpdated={() => fetchLeaves()}
        />
      )}

    </div>
  );
}
