
import { API_BASE_URL } from '../../api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AdminAnalytics,
  CreateStaffRequest,
  IssueItem,
  IssuePriorityValue,
  IssueStatusValue,
  UserSummary,
} from '../models/campusfix.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${API_BASE_URL}/Admin`;

  getAnalytics(): Observable<AdminAnalytics> {
    return this.http.get<AdminAnalytics>(
      `${this.apiUrl}/dashboard/analytics`
    );
  }

  getIssues(filters?: {
    status?: IssueStatusValue | null;
    priority?: IssuePriorityValue | null;
  }): Observable<IssueItem[]> {
    let params = new HttpParams();

    if (filters?.status) {
      params = params.set('status', filters.status.toString());
    }

    if (filters?.priority) {
      params = params.set('priority', filters.priority.toString());
    }

    return this.http.get<IssueItem[]>(
      `${this.apiUrl}/issues`,
      { params }
    );
  }

  getIssueById(id: number): Observable<IssueItem> {
    return this.http.get<IssueItem>(
      `${this.apiUrl}/issues/${id}`
    );
  }

  assignIssue(issueId: number, staffId: number): Observable<{
    message: string;
    issueId: number;
    assignedStaffId: number;
    staffName: string;
    status: string;
  }> {
    return this.http.put<{
      message: string;
      issueId: number;
      assignedStaffId: number;
      staffName: string;
      status: string;
    }>(
      `${this.apiUrl}/issues/${issueId}/assign`,
      { staffId }
    );
  }

  updateIssuePriority(
    issueId: number,
    priority: IssuePriorityValue
  ): Observable<{
    message: string;
    issueId: number;
    priority: string;
  }> {
    return this.http.put<{
      message: string;
      issueId: number;
      priority: string;
    }>(
      `${this.apiUrl}/issues/${issueId}/priority`,
      { priority }
    );
  }

  getStudents(): Observable<UserSummary[]> {
    return this.http.get<UserSummary[]>(
      `${this.apiUrl}/students`
    );
  }

  getStaff(): Observable<UserSummary[]> {
    return this.http.get<UserSummary[]>(
      `${this.apiUrl}/staff`
    );
  }

  createStaff(payload: CreateStaffRequest): Observable<{
    message: string;
    staffId: number;
    fullName: string;
    email: string;
    role: string;
    isActive: boolean;
  }> {
    return this.http.post<{
      message: string;
      staffId: number;
      fullName: string;
      email: string;
      role: string;
      isActive: boolean;
    }>(
      `${this.apiUrl}/staff`,
      payload
    );
  }

  updateStaffStatus(staffId: number, isActive: boolean): Observable<{
    message: string;
    staffId: number;
    isActive: boolean;
  }> {
    return this.http.put<{
      message: string;
      staffId: number;
      isActive: boolean;
    }>(
      `${this.apiUrl}/staff/${staffId}/status`,
      { isActive }
    );
  }
}
