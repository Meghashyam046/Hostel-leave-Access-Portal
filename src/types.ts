export type UserRole = 'student' | 'warden' | 'admin';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  rollNumber?: string;
  hostelBlock?: string;
  parentContact?: string;
  emergencyContact?: string;
  destinationAddress?: string;
  email?: string;
}

export type LeaveStatus = 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled';

export interface ReviewComment {
  id: string;
  leaveRequestId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  comment: string;
  createdAt: string;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  hostelBlock: string;
  leaveReason: string;
  fromDate: string;
  toDate: string;
  parentContact: string;
  destinationAddress: string;
  emergencyContact: string;
  status: LeaveStatus;
  createdAt: string;
  updatedAt: string;
  durationDays: number;
  reviewedBy?: string; // name
  reviewedById?: string;
  reviewComments?: ReviewComment[];
  emergencyAlert?: boolean; // Bonus: Emergency alert tagging
}

export interface HostelStat {
  block: string;
  capacity: number;
  occupied: number;
  onLeave: number;
}
