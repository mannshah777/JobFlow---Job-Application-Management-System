// ==========================================
// Authentication & User Types
// ==========================================

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  location?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  bio?: string;
  avatarUrl?: string;
  active: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

// ==========================================
// Application Enums & Types
// ==========================================

export type ApplicationStatus =
  | 'INTERESTED'
  | 'APPLIED'
  | 'ASSESSMENT'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'WITHDRAWN';

export type EmploymentType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'INTERNSHIP'
  | 'FREELANCE';

export type WorkMode = 'REMOTE' | 'HYBRID' | 'ON_SITE';

export interface Application {
  id: string;
  companyName: string;
  jobTitle: string;
  jobUrl?: string;
  location?: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  status: ApplicationStatus;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  appliedDate?: string;
  deadlineDate?: string;
  jobDescription?: string;
  personalNotes?: string;
  resumeVersionId?: string;
  resumeLabel?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  referralSource?: string;
  priority: number;
  starred: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationRequest {
  companyName: string;
  jobTitle: string;
  jobUrl?: string;
  location?: string;
  employmentType: EmploymentType;
  workMode: WorkMode;
  status: ApplicationStatus;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  appliedDate?: string;
  deadlineDate?: string;
  jobDescription?: string;
  personalNotes?: string;
  resumeVersionId?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  referralSource?: string;
  priority?: number;
  starred?: boolean;
}

export interface StatusHistory {
  id: string;
  fromStatus?: ApplicationStatus;
  toStatus: ApplicationStatus;
  note?: string;
  changedAt: string;
}

// ==========================================
// Interview Types
// ==========================================

export type InterviewType =
  | 'PHONE'
  | 'VIDEO'
  | 'ON_SITE'
  | 'TECHNICAL'
  | 'BEHAVIORAL'
  | 'PANEL'
  | 'FINAL'
  | 'OTHER';

export type InterviewStatus =
  | 'SCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RESCHEDULED'
  | 'NO_SHOW';

export type InterviewOutcome = 'PASSED' | 'FAILED' | 'PENDING' | 'CANCELLED';

export interface Interview {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  interviewType: InterviewType;
  scheduledAt: string;
  durationMinutes?: number;
  location?: string;
  meetingUrl?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  notes?: string;
  status: InterviewStatus;
  outcome?: InterviewOutcome;
  feedback?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InterviewRequest {
  interviewType: InterviewType;
  scheduledAt: string;
  durationMinutes?: number;
  location?: string;
  meetingUrl?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  notes?: string;
  status?: InterviewStatus;
  outcome?: InterviewOutcome;
  feedback?: string;
}

// ==========================================
// Reminder Types
// ==========================================

export type ReminderType =
  | 'APPLICATION_FOLLOW_UP'
  | 'INTERVIEW_REMINDER'
  | 'ASSESSMENT_DEADLINE'
  | 'RESUME_SUBMISSION'
  | 'CUSTOM';

export type ReminderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface Reminder {
  id: string;
  applicationId?: string;
  companyName?: string;
  interviewId?: string;
  reminderType: ReminderType;
  title: string;
  message?: string;
  dueAt: string;
  status: ReminderStatus;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderRequest {
  applicationId?: string;
  interviewId?: string;
  reminderType: ReminderType;
  title: string;
  message?: string;
  dueAt: string;
}

// ==========================================
// Notification Types
// ==========================================

export type NotificationType =
  | 'REMINDER'
  | 'STATUS_CHANGE'
  | 'INTERVIEW'
  | 'GENERAL'
  | 'SYSTEM';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  relatedEntityId?: string;
  relatedEntityType?: string;
  createdAt: string;
}

// ==========================================
// Resume Types
// ==========================================

export interface ResumeVersion {
  id: string;
  label: string;
  fileName: string;
  fileSize: number;
  contentType: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// Activity Timeline Types
// ==========================================

export type ActivityEventType =
  | 'APPLICATION_CREATED'
  | 'STATUS_CHANGED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_UPDATED'
  | 'INTERVIEW_CANCELLED'
  | 'REMINDER_CREATED'
  | 'REMINDER_COMPLETED'
  | 'NOTE_ADDED'
  | 'RESUME_ASSOCIATED';

export interface ActivityLog {
  id: string;
  applicationId: string;
  eventType: ActivityEventType;
  description: string;
  metadata?: string;
  occurredAt: string;
}

// ==========================================
// Analytics Types
// ==========================================

export interface DashboardSummary {
  totalApplications: number;
  inProgressApplications: number;
  upcomingInterviews: number;
  totalOffers: number;
  pendingReminders: number;
  overdueReminders: number;
  rejectedApplications: number;
}

export interface StatusDistribution {
  status: ApplicationStatus;
  count: number;
  percentage: number;
}

export interface ApplicationTrend {
  date: string;
  count: number;
}

export interface ConversionRates {
  interviewRate: number;
  offerRate: number;
  rejectionRate: number;
  responseRate: number;
}

// ==========================================
// Common API Response Types
// ==========================================

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
