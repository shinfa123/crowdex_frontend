import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserManagement } from './components/user-management/user-management';
import { EventManagement } from './components/event-management/event-management';
import { VenueManagement } from './components/venue-management/venue-management';
import { LiveDashboard } from './components/live-dashboard/live-dashboard';
import { About } from './components/about/about';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user-role.enum';

/** All available menu items with role access list */
const ALL_MENU_ITEMS = [
  { id: 1, name: 'Live Event & DashBoard', icon: 'fas fa-chart-line', roles: [UserRole.Admin, UserRole.EventOrganizer, UserRole.SecurityPersonnel] },
  { id: 2, name: 'Event Management', icon: 'fas fa-calendar-alt', roles: [UserRole.Admin, UserRole.EventOrganizer] },
  { id: 3, name: 'Venue Management', icon: 'fas fa-map-marked-alt', roles: [UserRole.Admin] },
  { id: 4, name: 'User Management', icon: 'fas fa-users', roles: [UserRole.Admin] },
  { id: 5, name: 'About', icon: 'fas fa-info-circle', roles: [UserRole.Admin, UserRole.EventOrganizer, UserRole.SecurityPersonnel] },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, UserManagement, EventManagement, VenueManagement, LiveDashboard, About],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  router = inject(Router);
  authService = inject(AuthService);

  menuItems: typeof ALL_MENU_ITEMS = [];
  selectedMenu: string = 'Live Event & DashBoard';

  // Top-right user info
  loggedInUsername: string = '';
  loggedInRoleLabel: string = '';

  ngOnInit() {
    const role = this.authService.getUserRole() as UserRole;
    // Filter menu items based on user role
    this.menuItems = ALL_MENU_ITEMS.filter(item => item.roles.includes(role));

    // Default to first accessible menu
    if (this.menuItems.length > 0) {
      this.selectedMenu = this.menuItems[0].name;
    }

    // Load user info for top-right display
    this.loggedInUsername = this.authService.getUsername();
    this.loggedInRoleLabel = this.authService.getUserRoleLabel();
  }

  onMenuClick(menuName: string) {
    this.selectedMenu = menuName;
  }

  logout() {
    this.authService.clearToken();
    this.authService.clearUserInfo();
    this.router.navigateByUrl('/login');
  }
}
