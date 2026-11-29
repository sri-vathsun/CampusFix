import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  IssueItem,
  formatStatusLabel,
  priorityBadgeClass,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './student-dashboard.html',
})
export class StudentDashboardComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly issues = signal<IssueItem[]>([]);

  readonly totalCount = computed(() => this.issues().length);
  readonly pendingCount = computed(() => this.issues().filter((i) => i.status === 'Pending').length);
  readonly activeCount = computed(
    () => this.issues().filter((i) => i.status === 'Assigned' || i.status === 'InProgress').length
  );
  readonly resolvedCount = computed(() => this.issues().filter((i) => i.status === 'Resolved').length);
  readonly recentIssues = computed(() => this.issues().slice(0, 5));

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  ngOnInit(): void {
    this.studentService.getMyIssues().subscribe({
      next: (list) => {
        this.issues.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
