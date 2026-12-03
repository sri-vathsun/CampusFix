import { API_BASE_URL } from '../../api.config';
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
  private readonly apiUrl = `${API_BASE_URL}/Student`;

  getMyIssues(): Observable<IssueItem[]> {
    return this.http.get<IssueItem[]>(`${this.apiUrl}/issues`);
  }

  getIssueDetail(id: number): Observable<StudentIssueDetailResponse> {
    return this.http.get<StudentIssueDetailResponse>(`${this.apiUrl}/issues/${id}`);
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
    }>(`${this.apiUrl}/issues`, payload);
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
    }>(`${this.apiUrl}/issues/${issueId}/feedback`, payload);
  }

  getMyFeedback(): Observable<FeedbackItem[]> {
    return this.http.get<FeedbackItem[]>(`${this.apiUrl}/feedback`);
  }
}
