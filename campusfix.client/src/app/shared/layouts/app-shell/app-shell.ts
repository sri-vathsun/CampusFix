
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

type UserRole = 'Admin' | 'Student' | 'MaintenanceStaff';

interface NavigationItem {
  label: string;
  icon: string;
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
    LucideAngularModule
  ],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css'
})
export class AppShellComponent {

  // Temporary preview role.
  // Later, the actual role will come from the JWT token.
  currentRole: UserRole = 'Admin';

  sidebarCollapsed = false;
  mobileMenuOpen = false;
  notificationsOpen = false;

  get navigationItems(): NavigationItem[] {

    if (this.currentRole === 'Admin') {
      return [
        {
          label: 'Dashboard',
          icon: 'layout-dashboard',
          route: '/admin/dashboard'
        },
        {
          label: 'Issues',
          icon: 'clipboard-list',
          route: '/admin/issues'
        },
        {
          label: 'Students',
          icon: 'users',
          route: '/admin/students'
        },
        {
          label: 'Maintenance Staff',
          icon: 'wrench',
          route: '/admin/staff'
        }
      ];
    }

    if (this.currentRole === 'Student') {
      return [
        {
          label: 'Dashboard',
          icon: 'layout-dashboard',
          route: '/student/dashboard'
        },
        {
          label: 'Report an Issue',
          icon: 'plus-circle',
          route: '/student/report-issue'
        },
        {
          label: 'My Issues',
          icon: 'clipboard-list',
          route: '/student/issues'
        },
        {
          label: 'Feedback',
          icon: 'star',
          route: '/student/feedback'
        }
      ];
    }

    return [
      {
        label: 'Dashboard',
        icon: 'layout-dashboard',
        route: '/maintenance/dashboard'
      },
      {
        label: 'Assigned Issues',
        icon: 'clipboard-check',
        route: '/maintenance/issues'
      },
      {
        label: 'Work Updates',
        icon: 'message-square-text',
        route: '/maintenance/updates'
      }
    ];
  }

  get roleLabel(): string {
    if (this.currentRole === 'MaintenanceStaff') {
      return 'Maintenance Staff';
    }

    return this.currentRole;
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  toggleNotifications(): void {
    this.notificationsOpen = !this.notificationsOpen;
  }

  changePreviewRole(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;

    if (
      value === 'Admin' ||
      value === 'Student' ||
      value === 'MaintenanceStaff'
    ) {
      this.currentRole = value;
    }

    this.closeMobileMenu();
  }
}
