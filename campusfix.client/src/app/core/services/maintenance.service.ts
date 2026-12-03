import { API_BASE_URL } from '../../api.config';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IssueItem, WorkUpdateItem } from '../models/campusfix.models';

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${API_BASE_URL}/MaintenanceStaff`;

  getAssignedIssues(): Observable<IssueItem[]> {
    return this.http.get<IssueItem[]>(`${this.apiUrl}/issues`);
  }

  startIssue(issueId: number): Observable<{
    message: string;
    issueId: number;
    status: string;
    updatedAt: string;
  }> {
    return this.http.put<{
      message: string;
      issueId: number;
      status: string;
      updatedAt: string;
    }>(`${this.apiUrl}/issues/${issueId}/start`, {});
  }

  getWorkUpdates(issueId: number): Observable<WorkUpdateItem[]> {
    return this.http.get<WorkUpdateItem[]>(`${this.apiUrl}/issues/${issueId}/updates`);
  }

  addWorkUpdate(issueId: number, notes: string): Observable<{
    message: string;
    workUpdateId: number;
    issueId: number;
    notes: string;
    createdAt: string;
  }> {
    return this.http.post<{
      message: string;
      workUpdateId: number;
      issueId: number;
      notes: string;
      createdAt: string;
    }>(`${this.apiUrl}/issues/${issueId}/updates`, { notes });
  }

  resolveIssue(issueId: number): Observable<{
    message: string;
    issueId: number;
    status: string;
    resolvedAt: string;
  }> {
    return this.http.put<{
      message: string;
      issueId: number;
      status: string;
      resolvedAt: string;
    }>(`${this.apiUrl}/issues/${issueId}/resolve`, {});
  }
}
