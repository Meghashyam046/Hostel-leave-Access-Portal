import { LeaveRequest } from "../types";
import { CheckCircle2, ShieldEllipsis, ShieldCheck, Printer, Calendar, Clock, MapPin, User, FileText, Phone } from "lucide-react";

interface PDFApprovalSlipProps {
  leave: LeaveRequest;
  onClose: () => void;
}

export default function PDFApprovalSlip({ leave, onClose }: PDFApprovalSlipProps) {
  const handlePrint = () => {
    window.print();
  };

  // Safe signature or date computation
  const printDate = new Date().toLocaleString();

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto print:p-0 print:bg-white print:relative print:inset-auto">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl overflow-hidden animate-scale-up print:border-0 print:shadow-none print:max-w-full">
        
        {/* Actions header (hidden in print) */}
        <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-200 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wider">Official Digital Outing Gatepass</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="py-1.5 px-3 bg-indigo-600 border border-indigo-700 hover:bg-indigo-500 text-white font-sans text-xs font-semibold rounded-lg shadow transition flex items-center gap-1.5"
              id="print-btn"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="py-1.5 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-sans text-xs font-semibold rounded-lg transition"
              id="close-pdf-btn"
            >
              Done
            </button>
          </div>
        </div>

        {/* Printable Outing Slip Content */}
        <div className="p-8 md:p-12 print:p-0 print:m-0" id="printable-gatepass">
          
          {/* Header */}
          <div className="text-center pb-6 border-b-2 border-dashed border-slate-300 relative">
            <h2 className="text-xl font-sans font-extrabold tracking-tight text-slate-900">
              NATIONAL INSTITUTE OF OUTING & CAMPUS AFFAIRS
            </h2>
            <p className="text-xs font-mono text-slate-500 mt-1 uppercase">
              Hostel Administration Office — Student Leave & Outing Approval Slip
            </p>
            <div className="mt-4 flex justify-center items-center gap-2 text-[10px] font-mono bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full w-max mx-auto border border-emerald-100 uppercase">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Authorized Gatepass Issued
            </div>
            
            {/* Stamp Indicator */}
            <div className="absolute top-2 right-2 border-4 border-emerald-500/25 text-emerald-500/35 font-mono font-bold uppercase tracking-wider rounded-xl py-1 px-3 text-[10px] transform rotate-12 print:opacity-100">
              APPROVED STAMP
            </div>
          </div>

          {/* Code Barcode Visual */}
          <div className="my-6 bg-slate-50 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between border border-slate-100 gap-4">
            <div>
              <span className="text-[10px] font-mono text-slate-400 block mb-0.5">GATEPASS SERIAL ID</span>
              <span className="text-xs font-mono font-bold text-slate-800 tracking-widest">{leave.id.toUpperCase()}</span>
            </div>
            {/* Simple representation of standard barcode with spans */}
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-[2px] h-8">
                {[1,3,2,4,1,2,3,1,4,2,1,3,2,1,4,2,3,1,2,4,1,1,3,2].map((w,i) => (
                  <span key={i} className="bg-slate-900 h-full" style={{ width: `${w}px` }} />
                ))}
              </div>
              <span className="text-[9px] font-mono text-slate-500 mt-1 tracking-widest">*{leave.id.toUpperCase()}*</span>
            </div>
          </div>

          {/* Student details details grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider border-b pb-1">
                Student & Hostel Details
              </h3>
              
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">STUDENT PROFILE</span>
                    <strong className="text-slate-800">{leave.studentName}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">ROLL NUMBER / ID</span>
                    <strong className="text-slate-800 uppercase">{leave.rollNumber}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Printer className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">HOSTEL BLOCK RESPONSIBLE</span>
                    <strong className="text-slate-800">{leave.hostelBlock}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-600 uppercase tracking-wider border-b pb-1">
                Outing & Itinerary Details
              </h3>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">DURATION</span>
                    <strong className="text-slate-800">{leave.fromDate} to {leave.toDate} ({leave.durationDays} Days)</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">DESTINATION ADDRESS</span>
                    <strong className="text-slate-800 text-xs line-clamp-2">{leave.destinationAddress}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 text-sm text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="text-xs font-mono text-slate-400 block">PARENT CONTACT / PHONE</span>
                    <strong className="text-slate-800">{leave.parentContact}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Outing validation terms */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 mb-8">
            <h4 className="text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide">Leave Approval Stamp Rules:</h4>
            <ul className="text-[10px] text-slate-500 list-disc list-inside space-y-1">
              <li>This pass is issued based on warden/reviewer consent with registry verification.</li>
              <li>Always carry this printout or digital copy along with your student identification card.</li>
              <li>You must enter and exit through the approved academic gates with logging timestamps.</li>
              <li>Returning late is subject to strict fine/disciplinary policy of the hostel.</li>
            </ul>
          </div>

          {/* Outing confirmation details & signature line */}
          <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-200">
            <div>
              <span className="text-[10px] font-mono text-slate-400 block mb-1">APPROVED SIGNATURE</span>
              <span className="text-xs font-semibold text-slate-800 block italic mb-0.5">{leave.reviewedBy || "Hostel Warden"}</span>
              <span className="text-[9px] font-mono text-emerald-600 uppercase flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Digitally Signed & Approved
              </span>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] font-mono text-slate-400 block mb-1">GENERATION DATE</span>
              <span className="text-xs text-slate-800 font-medium block">{printDate}</span>
              <span className="text-[9px] font-mono text-slate-400 block uppercase">Printed from H-LMS Cloud</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
