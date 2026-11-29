import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { IssueItem, WorkUpdateItem } from '../models/campusfix.models';

@Injectable({ providedIn: 'root' })
export class MaintenanceService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7117/api/Admin';

  getAssignedIssues(): Observable<IssueItem[]> {
    return this.http.get<IssueItem[]>('/api/MaintenanceStaff/issues');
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
    }>(`/api/MaintenanceStaff/issues/${issueId}/start`, {});
  }

  getWorkUpdates(issueId: number): Observable<WorkUpdateItem[]> {
    return this.http.get<WorkUpdateItem[]>(`/api/MaintenanceStaff/issues/${issueId}/updates`);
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
    }>(`/api/MaintenanceStaff/issues/${issueId}/updates`, { notes });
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
    }>(`/api/MaintenanceStaff/issues/${issueId}/resolve`, {});
  }
}
