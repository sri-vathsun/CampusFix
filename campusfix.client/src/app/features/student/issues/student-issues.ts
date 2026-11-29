import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  FeedbackItem,
  IssueItem,
  StudentIssueDetailResponse,
  formatStatusLabel,
  priorityBadgeClass,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-student-issues',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe],
  templateUrl: './student-issues.html',
  styleUrl: './student-issues.css',
})
export class StudentIssuesComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly issues = signal<IssueItem[]>([]);
  readonly feedbacks = signal<FeedbackItem[]>([]);
  readonly statusFilter = signal('');

  readonly detailLoading = signal(false);
  readonly selectedDetail = signal<StudentIssueDetailResponse | null>(null);

  readonly rating = signal(5);
  readonly comments = signal('');
  readonly submittingFeedback = signal(false);

  readonly feedbackIssueIds = computed(
    () => new Set(this.feedbacks().map((f) => f.issueId))
  );

  readonly filteredIssues = computed(() => {
    const status = this.statusFilter();
    if (!status) return this.issues();
    return this.issues().filter((i) => i.status === status);
  });

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    forkJoin({
      issues: this.studentService.getMyIssues(),
      feedback: this.studentService.getMyFeedback(),
    }).subscribe({
      next: ({ issues, feedback }) => {
        this.issues.set(issues);
        this.feedbacks.set(feedback);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load your issues.');
        this.loading.set(false);
      },
    });
  }

  openDetail(issue: IssueItem): void {
    this.detailLoading.set(true);
    this.selectedDetail.set(null);
    this.rating.set(5);
    this.comments.set('');

    this.studentService.getIssueDetail(issue.issueId).subscribe({
      next: (detail) => {
        this.selectedDetail.set(detail);
        this.detailLoading.set(false);
      },
      error: () => {
        this.toast.error('Unable to load issue progress.');
        this.detailLoading.set(false);
      },
    });
  }

  closeDetail(): void {
    this.selectedDetail.set(null);
    this.detailLoading.set(false);
  }

  hasFeedback(issueId: number): boolean {
    return this.feedbackIssueIds().has(issueId);
  }

  submitFeedback(): void {
    const detail = this.selectedDetail();
    if (!detail) return;

    this.submittingFeedback.set(true);
    this.studentService
      .submitFeedback(detail.issue.issueId, {
        rating: this.rating(),
        comments: this.comments().trim() || undefined,
      })
      .subscribe({
        next: (res) => {
          this.submittingFeedback.set(false);
          this.toast.success(res.message);
          this.loadData();
        },
        error: (err) => {
          this.submittingFeedback.set(false);
          this.toast.error(err?.error?.message || 'Unable to submit feedback.');
        },
      });
  }
}
