export type UserRole = 'Admin' | 'Student' | 'MaintenanceStaff';

export type IssueStatusLabel = 'Pending' | 'Assigned' | 'InProgress' | 'Resolved';
export type IssuePriorityLabel = 'Low' | 'Medium' | 'High' | 'Critical';

export enum IssueStatusValue {
  Pending = 1,
  Assigned = 2,
  InProgress = 3,
  Resolved = 4,
}

export enum IssuePriorityValue {
  Low = 1,
  Medium = 2,
  High = 3,
  Critical = 4,
}

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface IssueItem {
  issueId: number;
  title: string;
  description: string;
  category: string;
  location: string;
  imageUrl?: string | null;
  status: IssueStatusLabel;
  priority: IssuePriorityLabel;
  studentId?: number;
  studentName?: string | null;
  assignedStaffId?: number | null;
  assignedStaffName?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  resolvedAt?: string | null;
}

export interface IssueProgressStep {
  status: IssueStatusLabel;
  completed: boolean;
  message: string;
  date: string | null;
}

export interface StudentIssueDetailResponse {
  issue: IssueItem;
  progress: IssueProgressStep[];
}

export interface CreateIssueRequest {
  title: string;
  description: string;
  category: string;
  location: string;
}

export interface CreateFeedbackRequest {
  rating: number;
  comments?: string;
}

export interface FeedbackItem {
  feedbackId: number;
  issueId: number;
  rating: number;
  comments?: string | null;
  createdAt: string;
}

export interface UserSummary {
  userId: number;
  fullName: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateStaffRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface AdminAnalytics {
  totalIssues: number;
  pendingIssues: number;
  assignedIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  totalStudents: number;
  totalStaff: number;
  prioritySummary: { priority: IssuePriorityLabel; count: number }[];
}

export interface WorkUpdateItem {
  workUpdateId: number;
  notes: string;
  createdAt: string;
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case 'Pending':
      return 'badge badge-pending';
    case 'Assigned':
      return 'badge badge-assigned';
    case 'InProgress':
      return 'badge badge-inprogress';
    case 'Resolved':
      return 'badge badge-resolved';
    default:
      return 'badge badge-low';
  }
}

export function formatStatusLabel(status: string): string {
  return status === 'InProgress' ? 'In Progress' : status;
}

export function priorityBadgeClass(priority: string): string {
  switch (priority) {
    case 'Low':
      return 'badge badge-low';
    case 'Medium':
      return 'badge badge-medium';
    case 'High':
      return 'badge badge-high';
    case 'Critical':
      return 'badge badge-critical';
    default:
      return 'badge badge-low';
  }
}

export function priorityLabelToEnum(priority: IssuePriorityLabel): IssuePriorityValue {
  switch (priority) {
    case 'Low':
      return IssuePriorityValue.Low;
    case 'Medium':
      return IssuePriorityValue.Medium;
    case 'High':
      return IssuePriorityValue.High;
    case 'Critical':
      return IssuePriorityValue.Critical;
  }
}
