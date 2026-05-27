import React, { useState, useEffect } from "react";
import { User, LeaveRequest, LeaveStatus } from "../types";
import { leaveService, notificationService } from "../lib/db";
import { Plus, Edit2, Calendar, FileText, Phone, MapPin, Download, AlertCircle, Trash2, SlidersHorizontal, Sparkles, MessageCircle, Info, Mail, ExternalLink, Send } from "lucide-react";
import PDFApprovalSlip from "./PDFApprovalSlip";
import LeaveDetailsModal from "./LeaveDetailsModal";

interface StudentDashboardProps {
  currentUser: User;
  onLogout: () => void;
}

export default function StudentDashboard({ currentUser, onLogout }: StudentDashboardProps) {
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states (Submit and Edit)
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLeave, setEditingLeave] = useState<LeaveRequest | null>(null);

  // Form Field states
  const [leaveReason, setLeaveReason] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [parentContact, setParentContact] = useState(currentUser.parentContact || "");
  const [emergencyContact, setEmergencyContact] = useState(currentUser.emergencyContact || "");
  const [destinationAddress, setDestinationAddress] = useState(currentUser.destinationAddress || "");
  const [emergencyAlert, setEmergencyAlert] = useState(false);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Selected details for modal view
  const [selectedLeaveId, setSelectedLeaveId] = useState<string | null>(null);
  const [showPdfLeave, setShowPdfLeave] = useState<LeaveRequest | null>(null);

  useEffect(() => {
    fetchLeaves();
    fetchNotifications();
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const data = await leaveService.fetchLeaves({ role: "student", userId: currentUser.id });
      setLeaves(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const data = await notificationService.fetchNotifications(currentUser.id);
      setNotifications(data);
    } catch (err: any) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const handleEditInitiation = (leave: LeaveRequest) => {
    setEditingLeave(leave);
    setLeaveReason(leave.leaveReason);
    setFromDate(leave.fromDate);
    setToDate(leave.toDate);
    setParentContact(leave.parentContact);
    setEmergencyContact(leave.emergencyContact);
    setDestinationAddress(leave.destinationAddress);
    setEmergencyAlert(!!leave.emergencyAlert);
    setIsFormOpen(true);
    setError(null);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingLeave(null);
    setLeaveReason("");
    setFromDate("");
    setToDate("");
    setParentContact(currentUser.parentContact || "");
    setEmergencyContact(currentUser.emergencyContact || "");
    setDestinationAddress(currentUser.destinationAddress || "");
    setEmergencyAlert(false);
    setError(null);
  };

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    const payload = {
      studentId: currentUser.id,
      studentName: currentUser.name,
      rollNumber: currentUser.rollNumber || "",
      hostelBlock: currentUser.hostelBlock || "",
      leaveReason,
      fromDate,
      toDate,
      parentContact,
      destinationAddress,
      emergencyContact,
      emergencyAlert
    };

    try {
      if (editingLeave) {
        // Edit flow
        const updated = await leaveService.updateLeave(editingLeave.id, payload);
        setSuccess("Leave request updated successfully!");
        handleFormClose();
      } else {
        // Create flow
        await leaveService.createLeave(payload);
        setSuccess("Leave request submitted for Warden review!");
        handleFormClose();
      }
      fetchLeaves();
      fetchNotifications();
    } catch (err: any) {
      setError(err.message || "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  const cancelLeave = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this leave request?")) return;
    try {
      await leaveService.cancelLeave(id);
      setSuccess("Leave request status updated to Cancelled.");
      fetchLeaves();
      fetchNotifications();
    } catch (err: any) {
      alert(err.message || "Failed to cancel request.");
    }
  };

  const filteredLeaves = leaves.filter(l => statusFilter === "all" || l.status === statusFilter);

  return (
    <div className="space-y-6">
      
      {/* Student Profile Overview Widget */}
      <div className="bg-white rounded-[24px] p-6 md:p-8 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.02)] relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-indigo-50/50 blur-2xl z-0" />
        
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-2.2 h-2.2 rounded-full bg-indigo-600 animate-pulse" />
            <span className="text-xs font-mono font-bold text-indigo-500 uppercase tracking-widest">Active Outing Profile</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Welcome, {currentUser.name}!
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-400 font-mono">
            <span>Roll: <strong className="text-slate-700 uppercase">{currentUser.rollNumber}</strong></span>
            <span className="text-slate-200">|</span>
            <span>Hostel: <strong className="text-slate-700">{currentUser.hostelBlock}</strong></span>
            <span className="text-slate-200">|</span>
            <span>Contact: <strong className="text-slate-600">{currentUser.parentContact}</strong></span>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsFormOpen(true)}
            className="py-3 px-5 bg-slate-900 duration-200 border border-slate-950 text-white font-display text-xs font-bold rounded-xl shadow hover:bg-slate-800 active:scale-[0.98] transition flex items-center gap-1.5 cursor-pointer"
            id="register-leave-btn"
          >
            <Plus className="w-4 h-4" /> Submit Leave Proposal
          </button>
          
          <button
            onClick={onLogout}
            className="py-3 px-5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-display text-xs font-bold rounded-xl transition cursor-pointer"
            id="student-logout-btn"
          >
            Logout
          </button>
        </div>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 rounded-r-2xl text-xs font-medium animate-fade-in" id="student-success-msg">
          {success}
        </div>
      )}

      {/* Main Content & Outing History section */}
      <div className="bento-card !p-0 overflow-hidden">
        
        {/* Header tools */}
        <div className="px-6 py-5 border-b border-slate-200/60 bg-slate-50/20 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-lg font-display font-bold text-slate-900">My Leave & Outing Applications</h2>
            <p className="text-xs text-slate-400 font-sans mt-0.5">View approvals, edit pending submissions, and download approved gatepasses.</p>
          </div>

          {/* Filtering */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1.5 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none"
              id="filter-status-student"
            >
              <option value="all">All Outing Statuses</option>
              <option value="pending">Pending Warden</option>
              <option value="in_review">In Review Process</option>
              <option value="approved">Approved Leaves</option>
              <option value="rejected">Rejected Leaves</option>
              <option value="cancelled">Cancelled Requests</option>
            </select>
          </div>
        </div>

        {/* List Grid */}
        <div className="p-6">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-slate-400 font-mono">Syncing leave history registries...</span>
            </div>
          ) : filteredLeaves.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {filteredLeaves.map((l) => (
                <div 
                  key={l.id} 
                  className={`p-5 rounded-2xl border transition hover:shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${
                    l.status === "approved" ? "border-emerald-200 bg-emerald-50/10" :
                    l.status === "rejected" ? "border-red-200 bg-red-50/10" :
                    l.status === "in_review" ? "border-amber-200 bg-amber-50/10" :
                    "border-slate-200 bg-white"
                  }`}
                  id={`leave-card-${l.id}`}
                >
                  <div className="space-y-2.5 flex-1 select-none">
                    <div className="flex items-center flex-wrap gap-2.5">
                      <span className="px-2 py-0.5 bg-slate-100 border text-slate-450 font-mono text-[10px] rounded-md font-bold uppercase">
                        ID: {l.id}
                      </span>
                      {l.emergencyAlert && (
                        <span className="px-2 py-0.5 bg-red-500/10 border border-red-200 text-red-600 font-mono text-[9px] rounded-md font-extrabold uppercase animate-pulse">
                          Emergency Outing Included
                        </span>
                      )}
                      
                      {/* Status Badging */}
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

                    <h3 className="text-sm font-sans font-bold text-slate-800 italic">
                      Reason: "{l.leaveReason}"
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-1.5 gap-x-4 text-xs text-slate-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>Dates: <strong>{l.fromDate} to {l.toDate}</strong> ({l.durationDays} Days)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="truncate max-w-[200px]" title={l.destinationAddress}>To: {l.destinationAddress}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Info className="w-4 h-4 text-slate-400" />
                        <span>Warden: {l.reviewedBy ? <strong className="text-slate-700">{l.reviewedBy}</strong> : <span className="text-slate-400 font-mono">Unassigned</span>}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Visual Audit feedback timeline button */}
                    <button
                      onClick={() => setSelectedLeaveId(l.id)}
                      className="py-1.5 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-lg transition text-center"
                      id={`btn-timeline-${l.id}`}
                    >
                      View Feedback Feedback
                    </button>

                    {/* Edit pending button */}
                    {l.status === "pending" && (
                      <button
                        onClick={() => handleEditInitiation(l)}
                        className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-sans text-xs font-semibold rounded-lg transition text-center"
                        id={`btn-edit-${l.id}`}
                      >
                        Edit Details
                      </button>
                    )}

                    {/* PDF Slip generating button */}
                    {l.status === "approved" && (
                      <button
                        onClick={() => setShowPdfLeave(l)}
                        className="py-1.5 px-3 bg-slate-900 duration-150 text-white hover:bg-slate-800 border font-sans text-xs font-semibold rounded-lg transition text-center flex items-center gap-1 shadow-sm"
                        id={`btn-pdf-${l.id}`}
                      >
                        <Download className="w-3 h-3" /> Gatepass Slip
                      </button>
                    )}

                    {/* Cancel request button */}
                    {(l.status === "pending" || l.status === "in_review") && (
                      <button
                        onClick={() => cancelLeave(l.id)}
                        className="py-1.5 px-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition text-center"
                        id={`btn-cancel-${l.id}`}
                        title="Cancel proposal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center border-2 border-dashed border-slate-200 rounded-3xl">
              <span className="text-xs font-mono text-slate-400">No leave requests found under the selected filters.</span>
            </div>
          )}
        </div>
      </div>

      {/* FORM MODAL: Submit / Edit request */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden animate-scale-up">
            
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <h3 className="text-sm font-sans font-bold text-slate-900 uppercase tracking-wide">
                {editingLeave ? "Edit Outing Leave Proposal" : "Submit Leave Application Form"}
              </h3>
              <button
                onClick={handleFormClose}
                className="p-1 px-2.5 bg-white border rounded-lg text-slate-500 hover:text-slate-800 text-xs font-semibold"
                id="close-form-btn"
              >
                Close
              </button>
            </div>

            <form onSubmit={submitLeave} className="p-6 space-y-4">
              
              {error && (
                <div className="p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-r-lg text-xs leading-relaxed flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Leave Justification / Reason</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Attending elder sister's wedding at Gurugram registry"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-800 font-medium"
                  id="form-reason"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">From Date</label>
                  <input
                    type="date"
                    required
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-700"
                    id="form-fromdate"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">To Date (Max 15 Days Allowed)</label>
                  <input
                    type="date"
                    required
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-700"
                    id="form-todate"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Destination Address Details</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Provide precise destination address with city and pincode"
                  value={destinationAddress}
                  onChange={(e) => setDestinationAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-800 font-medium whitespace-pre-wrap leading-relaxed resize-none"
                  id="form-address"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Parent Contact (10-15 Digits)</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={parentContact}
                    onChange={(e) => setParentContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-800 font-medium"
                    id="form-parent"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Emergency Outing Contact</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9112233445"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-slate-900 text-xs text-slate-800 font-medium"
                    id="form-emergency"
                  />
                </div>
              </div>

              {/* Emergency flag (Bonus) */}
              <div className="flex items-center gap-2 p-3 bg-red-50/50 border border-red-100 rounded-xl">
                <input
                  type="checkbox"
                  id="form-emergency-flag"
                  checked={emergencyAlert}
                  onChange={(e) => setEmergencyAlert(e.target.checked)}
                  className="w-3.5 h-3.5 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                />
                <label htmlFor="form-emergency-flag" className="text-[10.5px] text-red-800 font-semibold cursor-pointer">
                  Tag this as an Emergency Outing (Severe Medical or Family Emergency flag)
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 bg-slate-950 font-sans text-xs font-bold text-white rounded-xl shadow hover:bg-slate-900 active:scale-[0.99] transition disabled:bg-slate-400 cursor-pointer"
                id="submit-proposal-btn"
              >
                {submitting ? "Verifying with registry system..." : editingLeave ? "Update Leave Details" : "Publish Leave Request"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Leave details & Audit Feedback */}
      {selectedLeaveId && (
        <LeaveDetailsModal
          leaveId={selectedLeaveId}
          currentUser={currentUser}
          onClose={() => setSelectedLeaveId(null)}
          onLeaveUpdated={() => {
            fetchLeaves();
            fetchNotifications();
          }}
        />
      )}

      {/* MODAL: Outing Gatepass PDF slip view */}
      {showPdfLeave && (
        <PDFApprovalSlip
          leave={showPdfLeave}
          onClose={() => setShowPdfLeave(null)}
        />
      )}

      {/* INSTANT EMAIL NOTIFICATION STATUS (Nodemailer Staging Log) */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-indigo-50 p-2.5 rounded-xl border border-indigo-100">
              <Mail className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-sm font-sans font-bold text-slate-900 uppercase tracking-wide">
                Notification Logs
              </h3>
            </div>
          </div>
          <button
            onClick={fetchNotifications}
            className="py-1.5 px-3 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold rounded-lg text-slate-600 transition flex items-center gap-1 cursor-pointer w-fit"
          >
            Refresh Mail Logs
          </button>
        </div>

        {notifications.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {notifications.map((n) => (
              <div key={n.id} className="p-4 rounded-xl border border-slate-150 bg-slate-50/40 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-slate-400">
                      Dispatched: {new Date(n.timestamp).toLocaleString()}
                    </span>
                    <span className={`px-2 py-0.5 font-mono rounded text-[9px] font-bold uppercase ${
                      n.status === "approved" ? "bg-emerald-100 text-emerald-800 border border-emerald-200" :
                      n.status === "rejected" ? "bg-red-100 text-red-800 border border-red-200" :
                      "bg-amber-100 text-amber-800 border border-amber-200"
                    }`}>
                      {n.status}
                    </span>
                  </div>
                  
                  <h4 className="text-xs font-bold text-slate-800 font-sans mt-1">
                    {n.subject}
                  </h4>
                  
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1 italic">
                    "{n.comment || 'No reviews comments logged yet.'}"
                  </p>
                  
                  <div className="text-[11px] text-slate-400 font-mono mt-1.5 break-all">
                    Recipient inbox: <strong className="text-slate-600 font-medium">{n.studentEmail}</strong>
                  </div>
                </div>


              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 bg-slate-50/20 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-400 font-mono">
            No notification logs found. Review evaluations or updates from your Warden dashboard to trigger immediate dispatches.
          </div>
        )}
      </div>

    </div>
  );
}
