import { Component, inject } from '@angular/core';
import { CommonModule, NgClass, NgFor } from '@angular/common';
import { Router } from '@angular/router';
import { UserManagement } from './components/user-management/user-management';
import { EventManagement } from './components/event-management/event-management';
import { VenueManagement } from './components/venue-management/venue-management';
import { LiveDashboard } from './components/live-dashboard/live-dashboard';
import { About } from './components/about/about';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, UserManagement, EventManagement, VenueManagement, LiveDashboard, About],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  router = inject(Router);

  menuItems = [
    { id: 1, name: 'Live Event & DashBoard', icon: 'fas fa-chart-line' },
    { id: 2, name: 'Event Management', icon: 'fas fa-calendar-alt' },
    { id: 3, name: 'Venue Management', icon: 'fas fa-map-marked-alt' },
    { id: 4, name: 'User Management', icon: 'fas fa-users' },
    { id: 5, name: 'About', icon: 'fas fa-info-circle' }
  ];

  selectedMenu: string = 'Live Event & DashBoard';

  onMenuClick(menuName: string) {
    this.selectedMenu = menuName;
  }

  logout() {
    // Clear the JWT token from localStorage
    localStorage.removeItem('jwtToken');
    console.log('JWT token cleared');

    // Redirect to login page
    this.router.navigateByUrl('/login');
  }
}
