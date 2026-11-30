import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface NavigationItem {
  label: string;
  icon: 'dashboard' | 'issues' | 'users' | 'wrench' | 'plus' | 'star' | 'check';
  route: string;
}

@Component({
  selector: 'app-app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
})
export class AppShellComponent {
  private readonly auth = inject(AuthService);

  readonly user = this.auth.user;
  readonly currentRole = this.auth.role;

  readonly sidebarCollapsed = signal(false);
  readonly mobileMenuOpen = signal(false);

  readonly roleLabel = computed(() => {
    const role = this.currentRole();
    if (role === 'MaintenanceStaff') return 'Maintenance Staff';
    return role ?? 'User';
  });

  readonly userInitials = computed(() => {
    const name = this.user()?.fullName?.trim();
    if (!name) return 'U';
    const parts = name.split(/\s+/);
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  });

  readonly navigationItems = computed<NavigationItem[]>(() => {
    const role = this.currentRole();

    if (role === 'Admin') {
      return [
        { label: 'Dashboard', icon: 'dashboard', route: '/admin/dashboard' },
        { label: 'All Issues', icon: 'issues', route: '/admin/issues' },
        { label: 'Students', icon: 'users', route: '/admin/students' },
        { label: 'Maintenance Staff', icon: 'wrench', route: '/admin/staff' },
      ];
    }

    if (role === 'Student') {
      return [
        { label: 'Dashboard', icon: 'dashboard', route: '/student/dashboard' },
        { label: 'Report an Issue', icon: 'plus', route: '/student/report-issue' },
        { label: 'My Issues', icon: 'issues', route: '/student/issues' },
        { label: 'My Feedback', icon: 'star', route: '/student/feedback' },
      ];
    }

    return [
      { label: 'Dashboard', icon: 'dashboard', route: '/maintenance/dashboard' },
      { label: 'Assigned Issues', icon: 'check', route: '/maintenance/issues' },
    ];
  });

  toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => !v);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  signOut(): void {
    this.auth.logout(true);
  }
}
