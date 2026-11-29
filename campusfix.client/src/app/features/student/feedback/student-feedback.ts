import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../../core/services/student.service';
import { ToastService } from '../../../core/services/toast.service';
import { FeedbackItem } from '../../../core/models/campusfix.models';

@Component({
  selector: 'app-student-feedback',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe],
  templateUrl: './student-feedback.html',
})
export class StudentFeedbackComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly feedbackList = signal<FeedbackItem[]>([]);

  ngOnInit(): void {
    this.studentService.getMyFeedback().subscribe({
      next: (list) => {
        this.feedbackList.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.toast.error('Failed to load feedback history.');
        this.loading.set(false);
      },
    });
  }
}
