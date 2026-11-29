import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreateFeedbackRequest,
  CreateIssueRequest,
  FeedbackItem,
  IssueItem,
  StudentIssueDetailResponse,
} from '../models/campusfix.models';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7117/api/Admin';

  getMyIssues(): Observable<IssueItem[]> {
    return this.http.get<IssueItem[]>('/api/Student/issues');
  }

  getIssueDetail(id: number): Observable<StudentIssueDetailResponse> {
    return this.http.get<StudentIssueDetailResponse>(`/api/Student/issues/${id}`);
  }

  reportIssue(payload: CreateIssueRequest): Observable<{
    message: string;
    issueId: number;
    title: string;
    status: string;
    priority: string;
  }> {
    return this.http.post<{
      message: string;
      issueId: number;
      title: string;
      status: string;
      priority: string;
    }>('/api/Student/issues', payload);
  }

  submitFeedback(issueId: number, payload: CreateFeedbackRequest): Observable<{
    message: string;
    feedbackId: number;
    issueId: number;
    rating: number;
    comments?: string;
  }> {
    return this.http.post<{
      message: string;
      feedbackId: number;
      issueId: number;
      rating: number;
      comments?: string;
    }>(`/api/Student/issues/${issueId}/feedback`, payload);
  }

  getMyFeedback(): Observable<FeedbackItem[]> {
    return this.http.get<FeedbackItem[]>('/api/Student/feedback');
  }
}
