import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';
import {
  IssueItem,
  IssuePriorityLabel,
  IssuePriorityValue,
  IssueStatusValue,
  UserSummary,
  formatStatusLabel,
  priorityBadgeClass,
  priorityLabelToEnum,
  statusBadgeClass,
} from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-admin-issues',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin-issues.html',
  styleUrl: './admin-issues.css',
})
export class AdminIssuesComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly issues = signal<IssueItem[]>([]);
  readonly staffList = signal<UserSummary[]>([]);

  readonly statusFilter = signal<IssueStatusValue | ''>('');
  readonly priorityFilter = signal<IssuePriorityValue | ''>('');
  readonly searchQuery = signal('');

  readonly selectedIssue = signal<IssueItem | null>(null);
  readonly assignStaffId = signal<number | ''>('');
  readonly editPriority = signal<IssuePriorityValue>(IssuePriorityValue.Medium);
  readonly saving = signal(false);

  readonly activeStaff = computed(() => this.staffList().filter((s) => s.isActive));

  readonly filteredIssues = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.issues();
    return this.issues().filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        (i.studentName ?? '').toLowerCase().includes(q) ||
        (i.assignedStaffName ?? '').toLowerCase().includes(q)
    );
  });

  readonly statusBadgeClass = statusBadgeClass;
  readonly priorityBadgeClass = priorityBadgeClass;
  readonly formatStatusLabel = formatStatusLabel;

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    const status = this.statusFilter() ? Number(this.statusFilter()) as IssueStatusValue : null;
    const priority = this.priorityFilter() ? Number(this.priorityFilter()) as IssuePriorityValue : null;

    forkJoin({
      issues: this.adminService.getIssues({ status, priority }),
      staff: this.adminService.getStaff(),
    }).subscribe({
      next: ({ issues, staff }) => {
        this.issues.set(issues);
        this.staffList.set(staff);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load issues.');
        this.loading.set(false);
      },
    });
  }

  onFilterChange(): void {
    this.loadData();
  }

  openManageModal(issue: IssueItem): void {
    this.selectedIssue.set(issue);
    this.assignStaffId.set(issue.assignedStaffId ?? '');
    this.editPriority.set(priorityLabelToEnum(issue.priority as IssuePriorityLabel));
  }

  closeModal(): void {
    this.selectedIssue.set(null);
  }

  savePriority(): void {
    const issue = this.selectedIssue();
    if (!issue) return;

    this.saving.set(true);
    this.adminService.updateIssuePriority(issue.issueId, Number(this.editPriority()) as IssuePriorityValue).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toast.success(res.message);
        this.loadData();
        this.selectedIssue.update((cur) =>
          cur ? { ...cur, priority: res.priority as IssuePriorityLabel } : null
        );
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Failed to update priority.');
      },
    });
  }

  assignStaff(): void {
    const issue = this.selectedIssue();
    const staffId = Number(this.assignStaffId());
    if (!issue || !staffId) {
      this.toast.error('Please select an active maintenance staff member.');
      return;
    }

    this.saving.set(true);
    this.adminService.assignIssue(issue.issueId, staffId).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toast.success(`Assigned to ${res.staffName}`);
        this.loadData();
        this.closeModal();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message || 'Failed to assign issue.');
      },
    });
  }
}
