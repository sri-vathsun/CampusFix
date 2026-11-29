import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MaintenanceService } from '../../../core/services/maintenance.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  IssueItem,
  WorkUpdateItem,
  formatStatusLabel,
  priorityBadgeClass,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-maintenance-issues',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './maintenance-issues.html',
  styleUrl: './maintenance-issues.css',
})
export class MaintenanceIssuesComponent implements OnInit {
  private readonly maintenanceService = inject(MaintenanceService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly issues = signal<IssueItem[]>([]);
  readonly statusFilter = signal('');

  readonly selectedIssue = signal<IssueItem | null>(null);
  readonly updatesLoading = signal(false);
  readonly updates = signal<WorkUpdateItem[]>([]);
  readonly newNote = signal('');
  readonly actionBusy = signal(false);

  readonly filteredIssues = computed(() => {
    const status = this.statusFilter();
    if (!status) return this.issues();
    return this.issues().filter((i) => i.status === status);
  });

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  ngOnInit(): void {
    this.loadIssues();
  }

  loadIssues(): void {
    this.loading.set(true);
    this.maintenanceService.getAssignedIssues().subscribe({
      next: (list) => {
        this.issues.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load assigned issues.');
        this.loading.set(false);
      },
    });
  }

  startWork(issue: IssueItem): void {
    this.actionBusy.set(true);
    this.maintenanceService.startIssue(issue.issueId).subscribe({
      next: (res) => {
        this.actionBusy.set(false);
        this.toast.success(res.message);
        this.loadIssues();
        if (this.selectedIssue()?.issueId === issue.issueId) {
          this.selectedIssue.update((cur) => (cur ? { ...cur, status: 'InProgress' } : null));
        }
      },
      error: (err) => {
        this.actionBusy.set(false);
        this.toast.error(err?.error?.message || 'Unable to start issue.');
      },
    });
  }

  openWorkspace(issue: IssueItem): void {
    this.selectedIssue.set(issue);
    this.newNote.set('');
    this.loadUpdates(issue.issueId);
  }

  closeWorkspace(): void {
    this.selectedIssue.set(null);
    this.updates.set([]);
  }

  loadUpdates(issueId: number): void {
    this.updatesLoading.set(true);
    this.maintenanceService.getWorkUpdates(issueId).subscribe({
      next: (list) => {
        this.updates.set(list);
        this.updatesLoading.set(false);
      },
      error: () => {
        this.updatesLoading.set(false);
      },
    });
  }

  postWorkUpdate(): void {
    const issue = this.selectedIssue();
    const notes = this.newNote().trim();
    if (!issue || !notes) return;

    this.actionBusy.set(true);
    this.maintenanceService.addWorkUpdate(issue.issueId, notes).subscribe({
      next: (res) => {
        this.actionBusy.set(false);
        this.toast.success(res.message);
        this.newNote.set('');
        this.loadUpdates(issue.issueId);
      },
      error: (err) => {
        this.actionBusy.set(false);
        this.toast.error(err?.error?.message || 'Unable to add work update.');
      },
    });
  }

  resolveSelectedIssue(): void {
    const issue = this.selectedIssue();
    if (!issue) return;

    this.actionBusy.set(true);
    this.maintenanceService.resolveIssue(issue.issueId).subscribe({
      next: (res) => {
        this.actionBusy.set(false);
        this.toast.success(res.message);
        this.closeWorkspace();
        this.loadIssues();
      },
      error: (err) => {
        this.actionBusy.set(false);
        this.toast.error(err?.error?.message || 'Unable to resolve issue.');
      },
    });
  }
}
