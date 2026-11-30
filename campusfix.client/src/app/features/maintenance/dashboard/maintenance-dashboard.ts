import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MaintenanceService } from '../../../core/services/maintenance.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  IssueItem,
  formatStatusLabel,
  priorityBadgeClass,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-maintenance-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './maintenance-dashboard.html',
})
export class MaintenanceDashboardComponent implements OnInit {
  private readonly maintenanceService = inject(MaintenanceService);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly issues = signal<IssueItem[]>([]);

  readonly totalAssigned = computed(() => this.issues().length);
  readonly awaitingStart = computed(() => this.issues().filter((i) => i.status === 'Assigned').length);
  readonly inProgress = computed(() => this.issues().filter((i) => i.status === 'InProgress').length);
  readonly resolved = computed(() => this.issues().filter((i) => i.status === 'Resolved').length);
  readonly activeQueue = computed(() =>
    this.issues().filter((i) => i.status === 'Assigned' || i.status === 'InProgress').slice(0, 6)
  );

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  ngOnInit(): void {
    this.maintenanceService.getAssignedIssues().subscribe({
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
