import { Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './shared/layouts/app-shell/app-shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register').then((m) => m.RegisterComponent),
  },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        canActivate: [roleGuard(['Admin'])],
        children: [
          {
            path: 'dashboard',
            loadComponent: () =>
              import('./features/admin/dashboard/admin-dashboard').then(
                (m) => m.AdminDashboardComponent
              ),
          },
          {
            path: 'issues',
            loadComponent: () =>
              import('./features/admin/issues/admin-issues').then(
                (m) => m.AdminIssuesComponent
              ),
          },
          {
            path: 'students',
            loadComponent: () =>
              import('./features/admin/students/admin-students').then(
                (m) => m.AdminStudentsComponent
              ),
          },
          {
            path: 'staff',
            loadComponent: () =>
              import('./features/admin/staff/admin-staff').then(
                (m) => m.AdminStaffComponent
              ),
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ],
      },
      {
        path: 'student',
        canActivate: [roleGuard(['Student'])],
        children: [
          {
            path: 'dashboard',
            loadComponent: () =>
              import('./features/student/dashboard/student-dashboard').then(
                (m) => m.StudentDashboardComponent
              ),
          },
          {
            path: 'report-issue',
            loadComponent: () =>
              import('./features/student/report-issue/report-issue').then(
                (m) => m.ReportIssueComponent
              ),
          },
          {
            path: 'issues',
            loadComponent: () =>
              import('./features/student/issues/student-issues').then(
                (m) => m.StudentIssuesComponent
              ),
          },
          {
            path: 'feedback',
            loadComponent: () =>
              import('./features/student/feedback/student-feedback').then(
                (m) => m.StudentFeedbackComponent
              ),
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ],
      },
      {
        path: 'maintenance',
        canActivate: [roleGuard(['MaintenanceStaff'])],
        children: [
          {
            path: 'dashboard',
            loadComponent: () =>
              import('./features/maintenance/dashboard/maintenance-dashboard').then(
                (m) => m.MaintenanceDashboardComponent
              ),
          },
          {
            path: 'issues',
            loadComponent: () =>
              import('./features/maintenance/issues/maintenance-issues').then(
                (m) => m.MaintenanceIssuesComponent
              ),
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
        ],
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
