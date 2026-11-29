import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserSummary } from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-admin-staff',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DatePipe],
  templateUrl: './admin-staff.html',
})
export class AdminStaffComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly staffList = signal<UserSummary[]>([]);
  readonly showCreateModal = signal(false);
  readonly creating = signal(false);
  readonly formError = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit(): void {
    this.loadStaff();
  }

  loadStaff(): void {
    this.loading.set(true);
    this.adminService.getStaff().subscribe({
      next: (list) => {
        this.staffList.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load maintenance staff.');
        this.loading.set(false);
      },
    });
  }

  openCreateModal(): void {
    this.form.reset();
    this.formError.set(null);
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  createStaff(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.creating.set(true);
    this.formError.set(null);

    this.adminService.createStaff(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.creating.set(false);
        this.toast.success(res.message);
        this.closeCreateModal();
        this.loadStaff();
      },
      error: (err) => {
        this.creating.set(false);
        this.formError.set(err?.error?.message || 'Unable to create staff account.');
      },
    });
  }

  toggleStatus(staff: UserSummary): void {
    const nextState = !staff.isActive;
    this.adminService.updateStaffStatus(staff.userId, nextState).subscribe({
      next: (res) => {
        this.toast.success(res.message);
        this.staffList.update((list) =>
          list.map((s) => (s.userId === staff.userId ? { ...s, isActive: res.isActive } : s))
        );
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Failed to update staff status.');
      },
    });
  }
}
