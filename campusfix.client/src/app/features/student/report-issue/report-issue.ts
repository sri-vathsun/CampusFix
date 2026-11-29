import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-report-issue',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './report-issue.html',
})
export class ReportIssueComponent {
  private readonly fb = inject(FormBuilder);
  private readonly studentService = inject(StudentService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly categories = [
    'Electrical',
    'Plumbing',
    'HVAC & Cooling',
    'IT & Wi-Fi',
    'Furniture & Fixtures',
    'Civil & Structural',
    'Cleanliness & Sanitation',
    'Other',
  ];

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(150)]],
    category: ['', [Validators.required, Validators.maxLength(100)]],
    location: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set(null);

    this.studentService.reportIssue(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.toast.success(res.message);
        this.router.navigate(['/student/issues']);
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(err?.error?.message || 'Unable to submit issue. Please try again.');
      },
    });
  }
}
