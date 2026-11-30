import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AdminService } from '../../../core/services/admin.service';
import {
  AdminAnalytics,
  IssueItem,
  formatStatusLabel,
  priorityBadgeClass,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly analytics = signal<AdminAnalytics | null>(null);
  readonly recentIssues = signal<IssueItem[]>([]);

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  readonly resolutionRate = computed(() => {
    const a = this.analytics();
    if (!a || a.totalIssues === 0) return 0;
    return Math.round((a.resolvedIssues / a.totalIssues) * 100);
  });

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      analytics: this.adminService.getAnalytics(),
      issues: this.adminService.getIssues(),
    }).subscribe({
      next: ({ analytics, issues }) => {
        this.analytics.set(analytics);
        this.recentIssues.set(issues.slice(0, 6));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load admin analytics. Please verify the API server is running.');
        this.loading.set(false);
      },
    });
  }

  priorityCount(priority: string): number {
    const item = this.analytics()?.prioritySummary.find((p) => p.priority === priority);
    return item?.count ?? 0;
  }

  priorityPercent(priority: string): number {
    const total = this.analytics()?.totalIssues ?? 0;
    if (total === 0) return 0;
    return Math.round((this.priorityCount(priority) / total) * 100);
  }
}
