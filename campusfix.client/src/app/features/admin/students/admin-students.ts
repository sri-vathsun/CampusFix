import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserSummary } from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe],
  templateUrl: './admin-students.html',
})
export class AdminStudentsComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly students = signal<UserSummary[]>([]);
  readonly search = signal('');

  readonly filteredStudents = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.students();
    return this.students().filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.adminService.getStudents().subscribe({
      next: (list) => {
        this.students.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load students.');
        this.loading.set(false);
      },
    });
  }
}
