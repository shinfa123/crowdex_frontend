import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css'
})
export class UserManagement implements OnInit {
  authService = inject(AuthService);
  cd = inject(ChangeDetectorRef);
  userList: any[] = [];
  isModalOpen = false;
  selectedUser: any = {};

  ngOnInit() {
    this.getAllUsers();
  }

  getAllUsers() {
    this.authService.getAdminUsers().subscribe({
      next: (res: any) => {
        console.log('User List API Response:', res);
        if (Array.isArray(res)) {
          this.userList = res;
        } else if (res && res.data && Array.isArray(res.data)) {
          this.userList = res.data;
        } else {
          console.warn('Unexpected response format:', res);
          this.userList = [];
        }
        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error fetching users:', err);
      }
    });
  }

  onEdit(user: any) {
    this.selectedUser = { ...user }; // Create a copy to avoid direct mutation
    this.isModalOpen = true;
  }

  onCloseModal() {
    this.isModalOpen = false;
    this.selectedUser = {};
  }

  onSave() {
    this.authService.signup(this.selectedUser).subscribe({
      next: (res: any) => {
        alert('User updated successfully');
        this.getAllUsers();
        this.onCloseModal();
      },
      error: (err: any) => {
        console.error('Error updating user:', err);
        alert('Failed to update user');
      }
    });
  }
}
