import { supabase, isSupabaseConfigured } from "./supabase";
import { User, LeaveRequest, ReviewComment, LeaveStatus, UserRole } from "../types";

// ==========================================
// LOCAL STORAGE FALLBACK SEED DATA & FUNCTIONS
// ==========================================

const DEFAULT_USERS: User[] = [
  {
    id: "uid_admin",
    username: "admin",
    name: "Director S. K. Sharma",
    role: "admin",
    email: "admin@college.edu",
  },
  {
    id: "uid_warden1",
    username: "wardena",
    name: "Dr. Ramesh Kumar (Block A)",
    role: "warden",
    hostelBlock: "Block A",
    email: "wardena@college.edu",
  },
  {
    id: "uid_warden2",
    username: "wardenb",
    name: "Prof. Anjali Mehta (Block B)",
    role: "warden",
    hostelBlock: "Block B",
    email: "wardenb@college.edu",
  },
  {
    id: "uid_warden3",
    username: "wardenc",
    name: "Dr. Vivek Chawla (Block C)",
    role: "warden",
    hostelBlock: "Block C",
    email: "wardenc@college.edu",
  },
  {
    id: "uid_student1",
    username: "student1",
    name: "Aarav Sharma",
    role: "student",
    rollNumber: "BT22ECE012",
    hostelBlock: "Block A",
    parentContact: "9876543210",
    emergencyContact: "9112233445",
    destinationAddress: "Flat 402, Shiv Shakti Enclave, New Delhi, 110021",
    email: "shyambadisa@gmail.com",
  },
  {
    id: "uid_student2",
    username: "student2",
    name: "Ishita Patel",
    role: "student",
    rollNumber: "BT21CSE045",
    hostelBlock: "Block B",
    parentContact: "8765432109",
    emergencyContact: "9887766554",
    destinationAddress: "Plot 12, Sector 15, Gandhinagar, Gujarat, 382016",
    email: "ishita@college.edu",
  },
  {
    id: "uid_student3",
    username: "student3",
    name: "Kabir Singh",
    role: "student",
    rollNumber: "BT23ME089",
    hostelBlock: "Block A",
    parentContact: "7654321098",
    emergencyContact: "9776655443",
    destinationAddress: "House No. 45, Civil Lines, Chandigarh, 160001",
    email: "kabir@college.edu",
  }
];

const DEFAULT_LEAVES: LeaveRequest[] = [
  {
    id: "leave_1",
    studentId: "uid_student1",
    studentName: "Aarav Sharma",
    rollNumber: "BT22ECE012",
    hostelBlock: "Block A",
    leaveReason: "Family Wedding in Gurgaon",
    fromDate: "2026-05-25",
    toDate: "2026-05-29",
    parentContact: "9876543210",
    destinationAddress: "Flat 402, Shiv Shakti Enclave, Gurgaon, Haryana",
    emergencyContact: "9112233445",
    status: "approved",
    createdAt: "2026-05-20T08:30:00Z",
    updatedAt: "2026-05-21T10:15:00Z",
    durationDays: 4,
    reviewedById: "uid_warden1",
    reviewedBy: "Dr. Ramesh Kumar (Block A)",
    reviewComments: [
      {
        id: "comm_1",
        leaveRequestId: "leave_1",
        authorId: "uid_warden1",
        authorName: "Dr. Ramesh Kumar (Block A)",
        authorRole: "warden",
        comment: "Wedding card verified. Leave approved for 4 days. Maintain registry at gate.",
        createdAt: "2026-05-21T10:15:00Z",
      }
    ],
  },
  {
    id: "leave_2",
    studentId: "uid_student2",
    studentName: "Ishita Patel",
    rollNumber: "BT21CSE045",
    hostelBlock: "Block B",
    leaveReason: "Medical Consultation - Dentist",
    fromDate: "2026-05-10",
    toDate: "2026-05-12",
    parentContact: "8765432109",
    destinationAddress: "Plot 12, Sector 15, Gandhinagar, Gujarat, 382016",
    emergencyContact: "9887766554",
    status: "approved",
    createdAt: "2026-05-08T09:00:00Z",
    updatedAt: "2026-05-08T14:30:00Z",
    durationDays: 2,
    reviewedById: "uid_warden2",
    reviewedBy: "Prof. Anjali Mehta (Block B)",
    reviewComments: [
      {
        id: "comm_2",
        leaveRequestId: "leave_2",
        authorId: "uid_warden2",
        authorName: "Prof. Anjali Mehta (Block B)",
        authorRole: "warden",
        comment: "Emergency checkup. Approved.",
        createdAt: "2026-05-08T14:30:00Z",
      }
    ],
  },
  {
    id: "leave_3",
    studentId: "uid_student3",
    studentName: "Kabir Singh",
    rollNumber: "BT23ME089",
    hostelBlock: "Block A",
    leaveReason: "Going home for weekend",
    fromDate: "2026-05-15",
    toDate: "2026-05-17",
    parentContact: "7654321098",
    destinationAddress: "House No. 45, Civil Lines, Chandigarh, 160001",
    emergencyContact: "9776655443",
    status: "rejected",
    createdAt: "2026-05-14T11:00:00Z",
    updatedAt: "2026-05-14T16:00:00Z",
    durationDays: 2,
    reviewedById: "uid_warden1",
    reviewedBy: "Dr. Ramesh Kumar (Block A)",
    reviewComments: [
      {
        id: "comm_3",
        leaveRequestId: "leave_3",
        authorId: "uid_warden1",
        authorName: "Dr. Ramesh Kumar (Block A)",
        authorRole: "warden",
        comment: "Attendance in engineering workshops is low this week. Weekend leave rejected. Focus on classes.",
        createdAt: "2026-05-14T16:00:00Z",
      }
    ],
  },
  {
    id: "leave_4",
    studentId: "uid_student1",
    studentName: "Aarav Sharma",
    rollNumber: "BT22ECE012",
    hostelBlock: "Block A",
    leaveReason: "Summer Internship Interview Prep Outing",
    fromDate: "2026-06-01",
    toDate: "2026-06-03",
    parentContact: "9876543210",
    destinationAddress: "Flat 402, Shiv Shakti Enclave, New Delhi, 110021",
    emergencyContact: "9112233445",
    status: "pending",
    createdAt: "2026-05-22T14:20:00Z",
    updatedAt: "2026-05-22T14:20:00Z",
    durationDays: 2,
    reviewComments: [],
  },
  {
    id: "leave_5",
    studentId: "uid_student2",
    studentName: "Ishita Patel",
    rollNumber: "BT21CSE045",
    hostelBlock: "Block B",
    leaveReason: "Severe Seasonal Fever & Weakness",
    fromDate: "2026-05-24",
    toDate: "2026-05-30",
    parentContact: "8765432109",
    destinationAddress: "Plot 12, Sector 15, Gandhinagar, Gujarat, 382016",
    emergencyContact: "9887766554",
    status: "in_review",
    createdAt: "2026-05-23T06:10:00Z",
    updatedAt: "2026-05-23T08:00:00Z",
    durationDays: 6,
    emergencyAlert: true,
    reviewedById: "uid_warden2",
    reviewedBy: "Prof. Anjali Mehta (Block B)",
    reviewComments: [
      {
        id: "comm_5",
        leaveRequestId: "leave_5",
        authorId: "uid_warden2",
        authorName: "Prof. Anjali Mehta (Block B)",
        authorRole: "warden",
        comment: "Contacted parent to verify medical necessity. Awaiting response / medical slip check.",
        createdAt: "2026-05-23T08:00:00Z",
      }
    ],
  }
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: "notif_1",
    leaveId: "leave_1",
    studentId: "uid_student1",
    studentName: "Aarav Sharma",
    studentEmail: "shyambadisa@gmail.com",
    subject: "Leave Request Approved",
    status: "approved",
    timestamp: "2026-05-21T10:15:00Z",
    comment: "Wedding card verified. Leave approved for 4 days."
  },
  {
    id: "notif_2",
    leaveId: "leave_5",
    studentId: "uid_student2",
    studentName: "Ishita Patel",
    studentEmail: "ishita@college.edu",
    subject: "Leave Request In Review",
    status: "in_review",
    timestamp: "2026-05-23T08:00:00Z",
    comment: "Contacted parent to verify medical necessity. Awaiting response / medical slip check."
  }
];

const getLocalStorage = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  if (!data) return defaultValue;
  try {
    return JSON.parse(data);
  } catch {
    return defaultValue;
  }
};

const setLocalStorage = (key: string, value: any) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// ==========================================
// DB MODEL CONVERTER HELPERS
// ==========================================

const userFromDb = (u: any): User => {
  if (!u) return null as any;
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    role: u.role as UserRole,
    rollNumber: u.roll_number,
    hostelBlock: u.hostel_block,
    parentContact: u.parent_contact,
    emergencyContact: u.emergency_contact,
    destinationAddress: u.destination_address,
    email: u.email
  };
};

const userToDb = (u: User) => {
  return {
    id: u.id,
    username: u.username,
    name: u.name,
    role: u.role,
    email: u.email,
    roll_number: u.rollNumber,
    hostel_block: u.hostelBlock,
    parent_contact: u.parentContact,
    emergency_contact: u.emergencyContact,
    destination_address: u.destinationAddress
  };
};

const leaveFromDb = (l: any): LeaveRequest => {
  if (!l) return null as any;
  return {
    id: l.id,
    studentId: l.student_id,
    studentName: l.student_name,
    rollNumber: l.roll_number,
    hostelBlock: l.hostel_block,
    leaveReason: l.leave_reason,
    fromDate: l.from_date,
    toDate: l.to_date,
    parentContact: l.parent_contact,
    destinationAddress: l.destination_address,
    emergencyContact: l.emergency_contact,
    status: l.status as LeaveStatus,
    createdAt: l.created_at,
    updatedAt: l.updated_at,
    durationDays: l.duration_days,
    reviewedBy: l.reviewed_by_name,
    reviewedById: l.reviewed_by_id,
    reviewComments: Array.isArray(l.review_comments) ? l.review_comments : [],
    emergencyAlert: !!l.emergency_alert
  };
};

const leaveToDb = (l: LeaveRequest) => {
  return {
    id: l.id,
    student_id: l.studentId,
    student_name: l.studentName,
    roll_number: l.rollNumber,
    hostel_block: l.hostelBlock,
    leave_reason: l.leaveReason,
    from_date: l.fromDate,
    to_date: l.toDate,
    parent_contact: l.parentContact,
    destination_address: l.destinationAddress,
    emergency_contact: l.emergencyContact,
    status: l.status,
    updated_at: l.updatedAt || new Date().toISOString(),
    duration_days: l.durationDays,
    reviewed_by_name: l.reviewedBy,
    reviewed_by_id: l.reviewedById,
    review_comments: l.reviewComments || [],
    emergency_alert: !!l.emergencyAlert
  };
};

// ==========================================
// SYSTEM SEED TRIGGER
// ==========================================

export const seedDatabaseIfEmpty = async () => {
  if (!isSupabaseConfigured) {
    const cachedUsers = localStorage.getItem("hlms_users");
    if (!cachedUsers) {
      setLocalStorage("hlms_users", DEFAULT_USERS);
      setLocalStorage("hlms_leaves", DEFAULT_LEAVES);
      setLocalStorage("hlms_notifications", DEFAULT_NOTIFICATIONS);
    }
    return;
  }

  try {
    const { count, error } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    if (error) {
      console.warn("Could not head query 'users' table. It might not be created yet.", error);
      return;
    }

    if (count === 0) {
      console.log("Supabase empty, seeding default entries...");
      
      // Insert users
      const dbUsers = DEFAULT_USERS.map(userToDb);
      const { error: userErr } = await supabase.from("users").insert(dbUsers);
      if (userErr) {
        console.error("Error seeding users:", userErr);
      }

      // Insert leaves
      const dbLeaves = DEFAULT_LEAVES.map(leaveToDb).map((l: any) => ({
        ...l,
        // Ensure default Timestamps conform properly 
        created_at: new Date().toISOString()
      }));
      const { error: leaveErr } = await supabase.from("leaves").insert(dbLeaves);
      if (leaveErr) {
        console.error("Error seeding leaves:", leaveErr);
      }

      // Insert notifications
      const dbNotifications = DEFAULT_NOTIFICATIONS.map((n: any) => ({
        id: n.id,
        leave_id: n.leaveId,
        student_id: n.studentId,
        student_name: n.studentName,
        student_email: n.studentEmail,
        subject: n.subject,
        status: n.status,
        timestamp: new Date().toISOString(),
        comment: n.comment
      }));
      await supabase.from("notifications").insert(dbNotifications);
    }
  } catch (err) {
    console.warn("Failed seeding checker loop:", err);
  }
};

// Trigger immediately on import so it's ready
seedDatabaseIfEmpty();

// ==========================================
// 1. AUTHENTICATION SERVICE ACTIONS
// ==========================================

export const authService = {
  getCurrentSession: async (): Promise<User | null> => {
    // Persistent state first
    const cachedUser = localStorage.getItem("hlms_current_user");
    if (cachedUser) {
      try {
        const u = JSON.parse(cachedUser);
        return u;
      } catch {
        // ignore
      }
    }

    if (!isSupabaseConfigured) {
      return null;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || !session.user) return null;

      // Fetch user profile
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("id", session.user.id)
        .single();

      if (profile) {
        const fullUser = userFromDb(profile);
        localStorage.setItem("hlms_current_user", JSON.stringify(fullUser));
        return fullUser;
      }
      return null;
    } catch {
      return null;
    }
  },

  signUp: async (payload: any): Promise<User> => {
    const { username, password, name, email, role } = payload;

    if (!isSupabaseConfigured) {
      const users = getLocalStorage<User[]>("hlms_users", DEFAULT_USERS);
      const exists = users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (exists) throw new Error("Username already exists.");

      const emailExists = users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
      if (emailExists) throw new Error("Email already registered.");

      const newUser: User = {
        id: "uid_" + Date.now(),
        username,
        name,
        role,
        email,
        rollNumber: payload.rollNumber,
        hostelBlock: payload.hostelBlock,
        parentContact: payload.parentContact,
        emergencyContact: payload.emergencyContact,
        destinationAddress: payload.destinationAddress
      };

      // save pass locally for simulated auth
      (newUser as any).password = password;

      users.push(newUser);
      setLocalStorage("hlms_users", users);
      localStorage.setItem("hlms_current_user", JSON.stringify(newUser));
      return newUser;
    }

    // Direct Supabase Auth and User insertion
    // 1. Register Auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          name,
          role
        }
      }
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error("Authendication failed to return user descriptor.");

    // 2. Put row into users table
    const newUserObj: User = {
      id: authData.user.id,
      username,
      name,
      role,
      email,
      rollNumber: payload.rollNumber,
      hostelBlock: payload.hostelBlock,
      parentContact: payload.parentContact,
      emergencyContact: payload.emergencyContact,
      destinationAddress: payload.destinationAddress
    };

    const { error: dbError } = await supabase
      .from("users")
      .insert(userToDb(newUserObj));

    if (dbError) {
      console.error("Profile creation error:", dbError);
      throw dbError;
    }

    localStorage.setItem("hlms_current_user", JSON.stringify(newUserObj));
    return newUserObj;
  },

  signIn: async (usernameField: string, passwordField: string): Promise<User> => {
    const usernameClean = usernameField.trim();
    
    if (!isSupabaseConfigured) {
      const users = getLocalStorage<any[]>("hlms_users", DEFAULT_USERS);
      const user = users.find(
        u => (u.username.toLowerCase() === usernameClean.toLowerCase() || (u.email && u.email.toLowerCase() === usernameClean.toLowerCase())) &&
        u.password === passwordField
      );

      if (!user) throw new Error("Invalid username or password.");
      const returnedUser = userFromDb(user);
      localStorage.setItem("hlms_current_user", JSON.stringify(returnedUser));
      return returnedUser;
    }

    // Real Supabase sign in. First lookup email from username or map directly.
    let email = usernameClean;
    if (!usernameClean.includes("@")) {
      // Find user email in users profile table
      const { data, error } = await supabase
        .from("users")
        .select("email")
        .eq("username", usernameClean)
        .maybeSingle();

      if (data && data.email) {
        email = data.email;
      } else {
        // Fallback for default seed accounts. If it's a seed account like 'student1' but isn't created in Supabase Auth yet,
        // we can automatically register them with 'password' using their default seed email so it works as expected out of box!
        const defaultMatch = DEFAULT_USERS.find(du => du.username === usernameClean);
        if (defaultMatch && passwordField === "password") {
          try {
            console.log("Auto-signup of seed user to Supabase:", defaultMatch.username);
            const signupPayload = {
              username: defaultMatch.username,
              password: "password",
              name: defaultMatch.name,
              email: defaultMatch.email || `${defaultMatch.username}@college.edu`,
              role: defaultMatch.role,
              rollNumber: defaultMatch.rollNumber,
              hostelBlock: defaultMatch.hostelBlock,
              parentContact: defaultMatch.parentContact,
              emergencyContact: defaultMatch.emergencyContact,
              destinationAddress: defaultMatch.destinationAddress
            };
            return await authService.signUp(signupPayload);
          } catch (signUpErr) {
            console.error("Auto signup of seed failing:", signUpErr);
          }
        }
        throw new Error("User account not found.");
      }
    }

    const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: passwordField
    });

    if (signInError) {
      // Fallback: If registration profile exists but auth didn't exist (or mismatched password) 
      throw signInError;
    }

    // Retrieve user profiles
    const { data: profile, error: profileErr } = await supabase
      .from("users")
      .select("*")
      .eq("id", authData.user.id)
      .single();

    if (profileErr || !profile) {
      throw new Error("Your user profile record is missing or deleted from database.");
    }

    const matchedUser = userFromDb(profile);
    localStorage.setItem("hlms_current_user", JSON.stringify(matchedUser));
    return matchedUser;
  },

  signOut: async () => {
    localStorage.removeItem("hlms_current_user");
    if (isSupabaseConfigured) {
      await supabase.auth.signOut().catch(() => {});
    }
  }
};

// ==========================================
// 2. LEAVE REQUEST CRUD OPERATIONS
// ==========================================

export const leaveService = {
  fetchLeaves: async (filters: {
    role: UserRole;
    userId: string;
    hostelBlock?: string;
    status?: string;
    search?: string;
    fromDate?: string;
    toDate?: string;
    wardenId?: string;
  }): Promise<LeaveRequest[]> => {
    if (!isSupabaseConfigured) {
      let filtered = [...getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES)];

      if (filters.role === "student") {
        filtered = filtered.filter(l => l.studentId === filters.userId);
      }

      if (filters.hostelBlock && filters.hostelBlock !== "all") {
        filtered = filtered.filter(l => l.hostelBlock === filters.hostelBlock);
      }

      if (filters.status && filters.status !== "all") {
        filtered = filtered.filter(l => l.status === filters.status);
      }

      if (filters.search) {
        const t = filters.search.toLowerCase();
        filtered = filtered.filter(l =>
          l.studentName.toLowerCase().includes(t) ||
          l.rollNumber.toLowerCase().includes(t) ||
          l.leaveReason.toLowerCase().includes(t) ||
          l.destinationAddress.toLowerCase().includes(t)
        );
      }

      if (filters.fromDate) {
        filtered = filtered.filter(l => l.fromDate >= filters.fromDate!);
      }

      if (filters.toDate) {
        filtered = filtered.filter(l => l.toDate <= filters.toDate!);
      }

      if (filters.wardenId) {
        filtered = filtered.filter(l => l.reviewedById === filters.wardenId);
      }

      // sort by created descending
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return filtered;
    }

    // Direct Supabase Query builder
    let query = supabase.from("leaves").select("*");

    if (filters.role === "student") {
      query = query.eq("student_id", filters.userId);
    }

    if (filters.hostelBlock && filters.hostelBlock !== "all") {
      query = query.eq("hostel_block", filters.hostelBlock);
    }

    if (filters.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }

    if (filters.fromDate) {
      query = query.gte("from_date", filters.fromDate);
    }

    if (filters.toDate) {
      query = query.lte("to_date", filters.toDate);
    }

    if (filters.wardenId) {
      query = query.eq("reviewed_by_id", filters.wardenId);
    }

    const { data, error } = await query;
    if (error) throw error;

    let parsed: LeaveRequest[] = data.map(leaveFromDb);

    if (filters.search) {
      const term = filters.search.toLowerCase();
      parsed = parsed.filter(l =>
        l.studentName.toLowerCase().includes(term) ||
        l.rollNumber.toLowerCase().includes(term) ||
        l.leaveReason.toLowerCase().includes(term) ||
        l.destinationAddress.toLowerCase().includes(term)
      );
    }

    parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return parsed;
  },

  fetchSingleLeave: async (id: string): Promise<LeaveRequest> => {
    if (!isSupabaseConfigured) {
      const list = getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);
      const found = list.find(l => l.id === id);
      if (!found) throw new Error("Leave request not found");
      return found;
    }

    const { data, error } = await supabase
      .from("leaves")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return leaveFromDb(data);
  },

  createLeave: async (payload: {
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
    emergencyAlert: boolean;
  }): Promise<LeaveRequest> => {
    // Dates math
    const start = new Date(payload.fromDate);
    const end = new Date(payload.toDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (durationDays > 15) {
      throw new Error("Exceeded allowed single leave duration. Maximum 15 days is allowed.");
    }

    const newLeave: LeaveRequest = {
      id: "leave_" + Date.now(),
      studentId: payload.studentId,
      studentName: payload.studentName,
      rollNumber: payload.rollNumber,
      hostelBlock: payload.hostelBlock,
      leaveReason: payload.leaveReason,
      fromDate: payload.fromDate,
      toDate: payload.toDate,
      parentContact: payload.parentContact,
      destinationAddress: payload.destinationAddress,
      emergencyContact: payload.emergencyContact,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      durationDays,
      reviewComments: [],
      emergencyAlert: payload.emergencyAlert
    };

    if (!isSupabaseConfigured) {
      const leavesList = getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);
      
      // overlapping check
      const duplicate = leavesList.find(l =>
        l.studentId === payload.studentId &&
        l.status !== "cancelled" &&
        l.status !== "rejected" &&
        ((payload.fromDate >= l.fromDate && payload.fromDate <= l.toDate) ||
         (payload.toDate >= l.fromDate && payload.toDate <= l.toDate) ||
         (l.fromDate >= payload.fromDate && l.fromDate <= payload.toDate))
      );

      if (duplicate) {
        throw new Error(`Duplicate leave request: overlaps with another leave from ${duplicate.fromDate} to ${duplicate.toDate}.`);
      }

      leavesList.push(newLeave);
      setLocalStorage("hlms_leaves", leavesList);

      // Add auto system notification log
      addNotificationLog({
        leaveId: newLeave.id,
        studentId: newLeave.studentId,
        studentName: newLeave.studentName,
        studentEmail: "shyambadisa@gmail.com",
        subject: "Leave Request Submitted",
        status: "pending",
        comment: `Leave proposal created for ${durationDays} days.`
      });

      return newLeave;
    }

    // overlapping check online
    const { data: overlaps, error: ovrErr } = await supabase
      .from("leaves")
      .select("*")
      .eq("student_id", payload.studentId)
      .neq("status", "cancelled")
      .neq("status", "rejected");

    if (overlaps) {
      const duplicate = overlaps.find(l =>
        (payload.fromDate >= l.from_date && payload.fromDate <= l.to_date) ||
        (payload.toDate >= l.from_date && payload.toDate <= l.to_date) ||
        (l.from_date >= payload.fromDate && l.from_date <= payload.toDate)
      );

      if (duplicate) {
        throw new Error(`Duplicate leave request: overlaps with another leave from ${duplicate.from_date} to ${duplicate.to_date}.`);
      }
    }

    const { error } = await supabase
      .from("leaves")
      .insert(leaveToDb(newLeave));

    if (error) throw error;

    // Trigger Notification
    addNotificationLog({
      leaveId: newLeave.id,
      studentId: newLeave.studentId,
      studentName: newLeave.studentName,
      studentEmail: payload.studentId ? `${payload.studentId}@college.edu` : "user@college.edu",
      subject: "Leave Request Submitted",
      status: "pending",
      comment: `Leave proposal created for ${durationDays} days.`
    }).catch(() => {});

    return newLeave;
  },

  updateLeave: async (id: string, payload: {
    leaveReason: string;
    fromDate: string;
    toDate: string;
    parentContact: string;
    destinationAddress: string;
    emergencyContact: string;
    emergencyAlert: boolean;
  }): Promise<LeaveRequest> => {
    const start = new Date(payload.fromDate);
    const end = new Date(payload.toDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (durationDays > 15) {
      throw new Error("Exceeded allowed single leave duration. Maximum 15 days is allowed.");
    }

    if (!isSupabaseConfigured) {
      const list = getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);
      const leave = list.find(l => l.id === id);
      if (!leave) throw new Error("Leave request not found");
      if (leave.status !== "pending") throw new Error("Only pending leaves can be modified.");

      // overlap check
      const duplicate = list.find(l =>
        l.id !== id &&
        l.studentId === leave.studentId &&
        l.status !== "cancelled" &&
        l.status !== "rejected" &&
        ((payload.fromDate >= l.fromDate && payload.fromDate <= l.toDate) ||
         (payload.toDate >= l.fromDate && payload.toDate <= l.toDate) ||
         (l.fromDate >= payload.fromDate && l.fromDate <= payload.toDate))
      );

      if (duplicate) {
        throw new Error(`Overlaps with another of your active leaves from ${duplicate.fromDate} to ${duplicate.toDate}.`);
      }

      leave.leaveReason = payload.leaveReason;
      leave.fromDate = payload.fromDate;
      leave.toDate = payload.toDate;
      leave.parentContact = payload.parentContact;
      leave.destinationAddress = payload.destinationAddress;
      leave.emergencyContact = payload.emergencyContact;
      leave.emergencyAlert = payload.emergencyAlert;
      leave.durationDays = durationDays;
      leave.updatedAt = new Date().toISOString();

      setLocalStorage("hlms_leaves", list);
      return leave;
    }

    const { data: curr } = await supabase.from("leaves").select("*").eq("id", id).single();
    if (curr.status !== "pending") {
      throw new Error("Only pending leaves can be modified.");
    }

    // overlap check
    const { data: overlaps } = await supabase
      .from("leaves")
      .select("*")
      .eq("student_id", curr.student_id)
      .neq("status", "cancelled")
      .neq("status", "rejected");

    if (overlaps) {
      const duplicate = overlaps.find(l =>
        l.id !== id &&
        ((payload.fromDate >= l.from_date && payload.fromDate <= l.to_date) ||
         (payload.toDate >= l.from_date && payload.toDate <= l.to_date) ||
         (l.from_date >= payload.fromDate && l.from_date <= payload.toDate))
      );

      if (duplicate) {
        throw new Error(`Overlaps with another of your active leaves from ${duplicate.from_date} to ${duplicate.to_date}.`);
      }
    }

    const updatedData = {
      leave_reason: payload.leaveReason,
      from_date: payload.fromDate,
      to_date: payload.toDate,
      parent_contact: payload.parentContact,
      destination_address: payload.destinationAddress,
      emergency_contact: payload.emergencyContact,
      emergency_alert: payload.emergencyAlert,
      duration_days: durationDays,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("leaves")
      .update(updatedData)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return leaveFromDb(data);
  },

  addLeaveReview: async (id: string, payload: {
    authorId: string;
    authorName: string;
    authorRole: UserRole;
    comment?: string;
    status: LeaveStatus;
  }): Promise<LeaveRequest> => {
    if (!isSupabaseConfigured) {
      const list = getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);
      const leave = list.find(l => l.id === id);
      if (!leave) throw new Error("Leave request not found");

      leave.status = payload.status;
      leave.reviewedById = payload.authorId;
      leave.reviewedBy = payload.authorName;
      leave.updatedAt = new Date().toISOString();

      if (payload.comment) {
        const commentObj: ReviewComment = {
          id: "comm_" + Date.now(),
          leaveRequestId: id,
          authorId: payload.authorId,
          authorName: payload.authorName,
          authorRole: payload.authorRole,
          comment: payload.comment,
          createdAt: new Date().toISOString()
        };
        leave.reviewComments = leave.reviewComments || [];
        leave.reviewComments.push(commentObj);
      }

      setLocalStorage("hlms_leaves", list);

      // Create notification entry
      addNotificationLog({
        leaveId: leave.id,
        studentId: leave.studentId,
        studentName: leave.studentName,
        studentEmail: "shyambadisa@gmail.com",
        subject: `Leave Request ${payload.status === "approved" ? "Approved" : payload.status === "rejected" ? "Rejected" : "Updated"}`,
        status: payload.status,
        comment: payload.comment || `Status shifted to ${payload.status}`
      });

      return leave;
    }

    // Direct Supabase JSONB update
    const { data: currLeave, error: fetchErr } = await supabase
      .from("leaves")
      .select("review_comments")
      .eq("id", id)
      .single();

    if (fetchErr) throw fetchErr;

    const comments: ReviewComment[] = currLeave.review_comments || [];
    if (payload.comment) {
      comments.push({
        id: "comm_" + Date.now(),
        leaveRequestId: id,
        authorId: payload.authorId,
        authorName: payload.authorName,
        authorRole: payload.authorRole,
        comment: payload.comment,
        createdAt: new Date().toISOString()
      });
    }

    const updatePack: any = {
      status: payload.status,
      reviewed_by_id: payload.authorId,
      reviewed_by_name: payload.authorName,
      review_comments: comments,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("leaves")
      .update(updatePack)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    const leafObj = leaveFromDb(data);

    // Create Notification Async Log
    addNotificationLog({
      leaveId: leafObj.id,
      studentId: leafObj.studentId,
      studentName: leafObj.studentName,
      studentEmail: leafObj.studentId ? `${leafObj.studentId}@college.edu` : "user@college.edu",
      subject: `Leave Request ${payload.status === "approved" ? "Approved" : payload.status === "rejected" ? "Rejected" : "Updated"}`,
      status: payload.status,
      comment: payload.comment || `Warden shifted status to ${payload.status}`
    }).catch(() => {});

    return leafObj;
  },

  cancelLeave: async (id: string): Promise<LeaveRequest> => {
    if (!isSupabaseConfigured) {
      const list = getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);
      const leave = list.find(l => l.id === id);
      if (!leave) throw new Error("Leave request not found");

      leave.status = "cancelled";
      leave.updatedAt = new Date().toISOString();

      setLocalStorage("hlms_leaves", list);

      addNotificationLog({
        leaveId: leave.id,
        studentId: leave.studentId,
        studentName: leave.studentName,
        studentEmail: "shyambadisa@gmail.com",
        subject: "Leave Request Cancelled",
        status: "cancelled",
        comment: "Cancelled by student."
      });

      return leave;
    }

    const { data, error } = await supabase
      .from("leaves")
      .update({
        status: "cancelled",
        updated_at: new Date().toISOString()
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    const leafObj = leaveFromDb(data);

    addNotificationLog({
      leaveId: leafObj.id,
      studentId: leafObj.studentId,
      studentName: leafObj.studentName,
      studentEmail: leafObj.studentId ? `${leafObj.studentId}@college.edu` : "user@college.edu",
      subject: "Leave Request Cancelled",
      status: "cancelled",
      comment: "Cancelled by student."
    }).catch(() => {});

    return leafObj;
  }
};

// ==========================================
// 3. EMAIL NOTIFICATIONS SIMULATION OPERATIONS
// ==========================================

export const addNotificationLog = async (data: {
  leaveId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  subject: string;
  status: string;
  comment?: string;
}) => {
  const logEntry = {
    id: "notif_" + Date.now(),
    leave_id: data.leaveId,
    student_id: data.studentId,
    student_name: data.studentName,
    student_email: data.studentEmail,
    subject: data.subject,
    status: data.status,
    timestamp: new Date().toISOString(),
    comment: data.comment || null
  };

  if (!isSupabaseConfigured) {
    const logs = getLocalStorage<any[]>("hlms_notifications", DEFAULT_NOTIFICATIONS);
    logs.push({
      id: logEntry.id,
      leaveId: logEntry.leave_id,
      studentId: logEntry.student_id,
      studentName: logEntry.student_name,
      studentEmail: logEntry.student_email,
      subject: logEntry.subject,
      status: logEntry.status,
      timestamp: logEntry.timestamp,
      comment: logEntry.comment
    });
    setLocalStorage("hlms_notifications", logs);
    return;
  }

  try {
    await supabase.from("notifications").insert(logEntry);
  } catch (err) {
    console.error("Failed adding notifications table row:", err);
  }
};

export const notificationService = {
  fetchNotifications: async (studentId?: string): Promise<any[]> => {
    if (!isSupabaseConfigured) {
      let logs = getLocalStorage<any[]>("hlms_notifications", DEFAULT_NOTIFICATIONS);
      if (studentId) {
        logs = logs.filter(l => l.studentId === studentId);
      }
      return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }

    let query = supabase.from("notifications").select("*");
    if (studentId) {
      query = query.eq("student_id", studentId);
    }

    const { data, error } = await query;
    if (error) throw error;

    const mapped = data.map((n: any) => ({
      id: n.id,
      leaveId: n.leave_id,
      studentId: n.student_id,
      studentName: n.student_name,
      studentEmail: n.student_email,
      subject: n.subject,
      status: n.status,
      timestamp: n.timestamp,
      comment: n.comment
    }));

    return mapped.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }
};

// ==========================================
// 4. ADMIN ANALYTICS & WARDENS SERVICES
// ==========================================

export const adminService = {
  fetchWardensList: async (): Promise<any[]> => {
    if (!isSupabaseConfigured) {
      const users = getLocalStorage<any[]>("hlms_users", DEFAULT_USERS);
      return users
        .filter(u => u.role === "warden")
        .map(u => ({ id: u.id, name: u.name, hostelBlock: u.hostelBlock }));
    }

    const { data, error } = await supabase
      .from("users")
      .select("id, name, hostel_block")
      .eq("role", "warden");

    if (error) throw error;
    return data.map((w: any) => ({
      id: w.id,
      name: w.name,
      hostelBlock: w.hostel_block
    }));
  },

  fetchAdminDashboardStats: async (): Promise<any> => {
    const leavesList = isSupabaseConfigured
      ? (await supabase.from("leaves").select("*")).data?.map(leaveFromDb) || []
      : getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);

    const total = leavesList.length;
    const approved = leavesList.filter(l => l.status === "approved").length;
    const rejected = leavesList.filter(l => l.status === "rejected").length;
    const pending = leavesList.filter(l => l.status === "pending").length;
    const inReview = leavesList.filter(l => l.status === "in_review").length;
    const cancelled = leavesList.filter(l => l.status === "cancelled").length;

    const blocks = ["Block A", "Block B", "Block C", "Block D"];
    const capacities: { [key: string]: number } = {
      "Block A": 120,
      "Block B": 150,
      "Block C": 90,
      "Block D": 80
    };

    const todayStr = new Date().toISOString().split("T")[0];

    const hostelWiseStats = blocks.map(block => {
      const leaveApprovedActive = leavesList.filter(l =>
        l.hostelBlock === block &&
        l.status === "approved" &&
        l.fromDate <= todayStr &&
        l.toDate >= todayStr
      ).length;

      const blockTotalLeaves = leavesList.filter(l => l.hostelBlock === block).length;
      const cap = capacities[block] || 100;
      const currentlyOnLeave = leaveApprovedActive;
      const occupied = Math.max(0, cap - currentlyOnLeave);

      return {
        block,
        capacity: cap,
        occupied,
        onLeave: currentlyOnLeave,
        totalLeavesSubmitted: blockTotalLeaves,
        percentage: total > 0 ? (blockTotalLeaves / total) * 100 : 0
      };
    });

    const studentFreqMap: { [key: string]: { name: string, roll: string, total: number, approved: number } } = {};
    leavesList.forEach(l => {
      if (!studentFreqMap[l.studentId]) {
        studentFreqMap[l.studentId] = {
          name: l.studentName,
          roll: l.rollNumber,
          total: 0,
          approved: 0
        };
      }
      studentFreqMap[l.studentId].total++;
      if (l.status === "approved") {
        studentFreqMap[l.studentId].approved++;
      }
    });

    const frequencyList = Object.values(studentFreqMap)
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    const occupancyTrends = [];
    const todayVal = new Date();
    const totalCapacity = Object.values(capacities).reduce((acc, v) => acc + v, 0);

    for (let i = -5; i <= 5; i++) {
      const d = new Date();
      d.setDate(todayVal.getDate() + i);
      const dateStr = d.toISOString().split("T")[0];

      const leavesOnDate = leavesList.filter(l =>
        l.status === "approved" &&
        l.fromDate <= dateStr &&
        l.toDate >= dateStr
      ).length;

      const onLeave = leavesOnDate;
      const occupancy = totalCapacity - onLeave;

      occupancyTrends.push({
        date: dateStr,
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        onLeave,
        occupancy,
        occupancyRate: Math.round((occupancy / totalCapacity) * 100)
      });
    }

    return {
      counters: {
        total,
        approved,
        rejected,
        pending,
        inReview,
        cancelled
      },
      hostels: hostelWiseStats,
      studentFrequency: frequencyList,
      occupancyTrends
    };
  },

  downloadCSV_Payload: async (): Promise<string> => {
    const list = isSupabaseConfigured
      ? (await supabase.from("leaves").select("*")).data?.map(leaveFromDb) || []
      : getLocalStorage<LeaveRequest[]>("hlms_leaves", DEFAULT_LEAVES);

    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    let csv = "ID,Student Name,Roll Number,Hostel Block,From Date,To Date,Duration (Days),Reason,Parent Contact,Emergency Contact,Status,Created At,Reviewed By\n";
    list.forEach(l => {
      const cleanReason = (l.leaveReason || "").replace(/"/g, '""');
      const reviewer = l.reviewedBy || "N/A";
      csv += `"${l.id}","${l.studentName}","${l.rollNumber}","${l.hostelBlock}","${l.fromDate}","${l.toDate}",${l.durationDays},"${cleanReason}","${l.parentContact}","${l.emergencyContact}","${l.status}","${l.createdAt}","${reviewer}"\n`;
    });

    return csv;
  }
};
