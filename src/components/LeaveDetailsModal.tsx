import React, { useState, useEffect } from "react";
import { LeaveRequest, User, LeaveStatus, ReviewComment, UserRole } from "../types";
import { leaveService } from "../lib/db";
import { X, Calendar, MapPin, User as UserIcon, Send, Badge, ShieldAlert, Sparkles, MessageSquareCode, Clock, FileCheck, HelpCircle, Mail } from "lucide-react";

interface LeaveDetailsModalProps {
  leaveId: string;
  currentUser: User;
  onClose: () => void;
  onLeaveUpdated: (updatedLeave: LeaveRequest) => void;
}

export default function LeaveDetailsModal({ leaveId, currentUser, onClose, onLeaveUpdated }: LeaveDetailsModalProps) {
  const [leave, setLeave] = useState<LeaveRequest | null>(null);
  const [studentHistory, setStudentHistory] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "timeline" | "history" | "notify">("details");

  // Review state
  const [comment, setComment] = useState("");
  const [statusVal, setStatusVal] = useState<LeaveStatus>("pending");
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLeave();
  }, [leaveId]);

  const fetchLeave = async () => {
    setLoading(true);
    try {
      const data = await leaveService.fetchSingleLeave(leaveId);
      setLeave(data);
      setStatusVal(data.status);
      
      // Fetch this specific student's history to fulfill warden requirement "Track student leave history"
      const history = await leaveService.fetchLeaves({ userId: data.studentId, role: "student" });
      // exclude current leave
      setStudentHistory(history.filter((l: LeaveRequest) => l.id !== leaveId));
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewAction = async (newStatus?: LeaveStatus) => {
    if (!leave) return;
    setUpdating(true);
    setError(null);

    const targetStatus = newStatus || statusVal;

    try {
      const updated = await leaveService.addLeaveReview(leave.id, {
        authorId: currentUser.id,
        authorName: currentUser.name,
        authorRole: currentUser.role,
        comment: comment.trim() !== "" ? comment.trim() : undefined,
        status: targetStatus
      });

      setLeave(updated);
      onLeaveUpdated(updated);
      setComment("");
      if (newStatus) {
        setStatusVal(newStatus);
      }
    } catch (err: any) {
      setError(err.message || "Failed to update review.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !leave) {
    return (
      <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-3xl shadow-xl flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono font-medium text-slate-500">Loading leave timeline details...</span>
        </div>
      </div>
    );
  }

  // Parent alert template builder (Bonus feature)
  const parentEmailSubject = `[HOSTEL LEAVE UPDATE] - Outing Leave ${leave.status.toUpperCase()} for ${leave.studentName}`;
  const parentEmailBody = `Dear Parent,

This is an automated notification from the Hostel Administration Management System (H-LMS).

Your ward, ${leave.studentName} (Roll No: ${leave.rollNumber}), currently staying in ${leave.hostelBlock}, has requested leave to visit:
${leave.destinationAddress}

Planned Dates: From ${leave.fromDate} to ${leave.toDate} (${leave.durationDays} Days).
Current Review Status: ${leave.status.toUpperCase()} ${leave.reviewedBy ? `by ${leave.reviewedBy}` : ""}

For emergency or further details, please contact our administrative desk or the warden office.

Sincerely,
${leave.reviewedBy || "Hostel Warden Office"}
National Outing Registry Team`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied notification template to clipboard!");
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl overflow-hidden animate-scale-up grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
        
        {/* Sidebar Info Panel */}
        <div className="md:col-span-4 bg-slate-900 text-white p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/60 to-slate-950/90 z-0" />
          
          <div className="relative z-10 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {leave.id}
                </span>
                
                {leave.emergencyAlert && (
                  <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-mono bg-red-500/20 text-red-300 border border-red-500/30">
                    <ShieldAlert className="w-3 h-3 text-red-400" /> Emergency
                  </span>
                )}
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase block">STUDENT PROPOSER</span>
              <h2 className="text-xl font-sans font-extrabold text-white mt-0.5">{leave.studentName}</h2>
              <p className="text-xs text-slate-300 font-mono uppercase mt-0.5 bg-white/5 py-1 px-2 rounded w-max">{leave.rollNumber}</p>
            </div>

            <div className="space-y-3.5 text-xs text-slate-300 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                <span>{leave.fromDate} to {leave.toDate} ({leave.durationDays} Days)</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{leave.destinationAddress}</span>
              </div>
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-teal-400" />
                <span>Block: <strong>{leave.hostelBlock}</strong></span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase block">LEAVE REASON</span>
              <p className="text-xs text-slate-200 mt-1.5 leading-relaxed bg-white/5 p-3 rounded-xl italic border border-white/5">
                "{leave.leaveReason}"
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 md:mt-0 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Warden Signature Status:</span>
            </div>
            <p className="text-xs text-teal-400 font-bold flex items-center gap-1 mt-1 font-mono uppercase">
              <FileCheck className="w-4 h-4" /> &middot; {leave.status}
            </p>
          </div>
        </div>

        {/* Action Panel */}
        <div className="md:col-span-8 p-6 flex flex-col justify-between bg-slate-50">
          
          <div>
            {/* Header and Close */}
            <div className="flex justify-between items-center mb-6">
              
              {/* Custom tabs */}
              <div className="flex bg-slate-200/80 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab("details")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition ${
                    activeTab === "details" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-details"
                >
                  Review Details
                </button>
                <button
                  onClick={() => setActiveTab("timeline")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition ${
                    activeTab === "timeline" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-timeline"
                >
                  Activity ({leave.reviewComments?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab("history")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition ${
                    activeTab === "history" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-history"
                >
                  Proposer Leave History
                </button>
                <button
                  onClick={() => setActiveTab("notify")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold transition ${
                    activeTab === "notify" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                  id="tab-notify"
                >
                  Parent Notification
                </button>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition text-slate-500 hover:text-slate-700"
                id="close-details-modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded-r-lg text-xs">
                {error}
              </div>
            )}

            {/* TAB CONTENT: DETAILS & AUDIT CONTROLS */}
            {activeTab === "details" && (
              <div className="space-y-4 animate-fade-in" id="pane-details">
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Leave Audit Summary</h3>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-150">
                      <span className="text-[10px] text-slate-400 font-mono block uppercase">Submitted At</span>
                      <strong className="text-slate-700 block mt-0.5">{new Date(leave.createdAt).toLocaleString()}</strong>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-150">
                      <span className="text-[10px] text-slate-400 font-mono block uppercase">Parent Outing Line</span>
                      <strong className="text-slate-700 block mt-0.5">{leave.parentContact}</strong>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 col-span-2">
                      <span className="text-[10px] text-slate-400 font-mono block uppercase">Emergency Outing Contact</span>
                      <strong className="text-slate-700 block mt-0.5">{leave.emergencyContact}</strong>
                    </div>
                  </div>
                </div>

                {/* Status Badging Selection Panel (only for wardens and admin users) */}
                {(currentUser.role === "warden" || currentUser.role === "admin") && (
                  <div className="bg-white p-5 rounded-2xl border border-indigo-150 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-indigo-500" /> Reviews & Decisions
                      </h4>
                      <span className="text-[10px] font-mono text-slate-400">Current Status: {leave.status.toUpperCase()}</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">
                          Set Leave Request Status Phase
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { st: "in_review", lbl: "In Review", color: "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-700 font-bold" },
                            { st: "approved", lbl: "Approve", color: "bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-700 font-bold" },
                            { st: "rejected", lbl: "Reject", color: "bg-red-50 hover:bg-red-100 border-red-300 text-red-700 font-bold" },
                            { st: "cancelled", lbl: "Cancel", color: "bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-700 font-bold" }
                          ].map((b) => (
                            <button
                              key={b.st}
                              type="button"
                              onClick={() => {
                                setStatusVal(b.st as LeaveStatus);
                                handleReviewAction(b.st as LeaveStatus);
                              }}
                              className={`py-2 text-center rounded-xl border font-mono text-[11px] uppercase transition cursor-pointer ${
                                statusVal === b.st ? `${b.color} ring-2 ring-indigo-500` : "bg-white hover:bg-slate-50 border-slate-200 text-slate-600"
                              }`}
                              id={`status-btn-${b.st}`}
                            >
                              {b.lbl}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase">
                          Review Comments
                        </label>
                        <textarea
                          placeholder="Provide specific approval directions or grounds for rejection..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-slate-800 outline-none h-20 resize-none font-sans text-slate-800"
                          id="comment-textarea"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleReviewAction()}
                        disabled={updating}
                        className="w-full bg-slate-900 border border-slate-950 text-white font-sans text-xs font-semibold py-2 rounded-xl hover:bg-slate-800 shadow-md flex justify-center items-center gap-1.5 cursor-pointer"
                        id="submit-review-btn"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {updating ? "Updating registry database..." : "Publish Commentary Statement"}
                      </button>

                      <p className="text-[10px] text-slate-500 font-sans text-center flex items-center justify-center gap-1 mt-1 pt-1 border-t border-slate-100">
                        <Mail className="w-3.5 h-3.5 text-indigo-500 inline shrink-0" />
                        Status updates automatically trigger a notification log entry for the student.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT: AUDIT TIMELINE */}
            {activeTab === "timeline" && (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 animate-fade-in" id="pane-timeline">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1 mb-2">
                    <Clock className="w-4 h-4 text-slate-400" /> Full Audit Status Timeline
                  </h3>

                  <div className="relative border-l-2 border-slate-200 pl-5 ml-2.5 space-y-6">
                    {/* Submission Node */}
                    <div className="relative">
                      <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-slate-300 border-2 border-white ring-4 ring-slate-100" />
                      <div>
                        <span className="text-[10px] font-mono text-slate-400">{new Date(leave.createdAt).toLocaleString()}</span>
                        <h4 className="text-xs font-bold text-slate-800 mt-0.5">Leave Proposal Submitted</h4>
                        <p className="text-[11px] text-slate-500 mt-1">Submitted by student {leave.studentName} with initial documentation rules.</p>
                      </div>
                    </div>

                    {/* Timeline Comments */}
                    {leave.reviewComments && leave.reviewComments.length > 0 ? (
                      leave.reviewComments.map((comm) => (
                        <div key={comm.id} className="relative">
                          <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-indigo-500 border-2 border-white ring-4 ring-indigo-500/10" />
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono text-slate-400">{new Date(comm.createdAt).toLocaleString()}</span>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-100 border text-slate-600 capitalize">
                                {comm.authorRole}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-slate-800 mt-0.5">{comm.authorName} commented:</h4>
                            <p className="text-[11px] text-slate-600 mt-1 italic p-2.5 bg-slate-50 border rounded-lg border-slate-150">
                              "{comm.comment}"
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="py-2 text-center text-xs text-slate-400 font-mono">
                        No official review commentary registered on this leave request yet.
                      </div>
                    )}

                    {/* Final Status Indicator Node */}
                    {leave.status !== "pending" && (
                      <div className="relative">
                        <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-slate-800 border-2 border-white ring-4 ring-slate-800/15" />
                        <div>
                          <span className="text-[10px] font-mono text-slate-400">{new Date(leave.updatedAt).toLocaleString()}</span>
                          <h4 className="text-xs font-bold text-slate-800 mt-0.5">Status shifted to {leave.status.toUpperCase()}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-sans">
                            Authoritatively logged by: <strong>{leave.reviewedBy || "Warden Council"}</strong>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: HISTORY TRACKING */}
            {activeTab === "history" && (
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 animate-fade-in" id="pane-history">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                    <UserIcon className="w-4 h-4 text-emerald-500" /> Historic Leave Records ({studentHistory.length})
                  </h3>

                  {studentHistory.length > 0 ? (
                    <div className="space-y-2.5">
                      {studentHistory.map((hist) => (
                        <div key={hist.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between font-sans">
                          <div>
                            <span className="text-[10px] font-mono text-slate-400">{hist.fromDate} to {hist.toDate} ({hist.durationDays} Days)</span>
                            <h4 className="text-xs font-semibold text-slate-800 mt-0.5 line-clamp-1">Reason: "{hist.leaveReason}"</h4>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${
                            hist.status === "approved" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                            hist.status === "rejected" ? "bg-red-50 text-red-700 border-red-200" :
                            hist.status === "in_review" ? "bg-amber-50 text-amber-700 border-amber-200" :
                            "bg-slate-100 text-slate-600 border-slate-200"
                          }`}>
                            {hist.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-xs text-slate-400 font-mono">
                      No other prior leave records logged for this student.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: PARENT NOTIFICATION */}
            {activeTab === "notify" && (
              <div className="space-y-4 animate-fade-in" id="pane-notify">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 font-sans">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                      <MessageSquareCode className="w-4 h-4 text-teal-500" /> Parent Notification Template Letter
                    </h3>
                    <button
                      onClick={() => copyToClipboard(parentEmailBody)}
                      className="py-1 px-2.5 bg-slate-900 border border-slate-950 text-white hover:bg-slate-800 text-[10px] font-semibold rounded-lg transition shadow-sm"
                      id="copy-template-btn"
                    >
                      Copy Template
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    This notification corresponds to physical verification mandates. Wardens/Admins can instantly copy this template and mail/text parents.
                  </p>

                  <div className="p-4 bg-slate-50 border rounded-xl border-slate-200 font-mono text-[10.5px] text-slate-700 whitespace-pre-wrap leading-relaxed max-h-[220px] overflow-y-auto">
                    <strong>Subject:</strong> {parentEmailSubject}
                    <hr className="my-2 border-slate-200" />
                    {parentEmailBody}
                  </div>
                </div>
              </div>
            )}

          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
            <button
              onClick={onClose}
              className="py-2 px-5 bg-slate-900 hover:bg-slate-800 active:scale-95 text-white font-sans text-xs font-bold rounded-xl transition shadow cursor-pointer"
              id="close-bottom-btn"
            >
              Understand & Dismiss
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
