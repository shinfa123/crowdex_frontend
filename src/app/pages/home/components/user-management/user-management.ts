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
  isCreate = false;
  selectedUser: any = {};
  formErrors: any = {};
  showPassword = false;
  currentUsername: string = '';

  ngOnInit() {
    this.currentUsername = this.authService.getUsername();
    this.getAllUsers();
  }

  get isCurrentUser(): boolean {
    if (!this.selectedUser || !this.selectedUser.userName || !this.currentUsername) return false;
    return this.selectedUser.userName.toLowerCase() === this.currentUsername.toLowerCase();
  }

  getAllUsers() {
    this.authService.getAdminUsers().subscribe({
      next: (res: any) => {
        console.log('User List API Response:', res);
        let list = [];
        if (Array.isArray(res)) {
          list = res;
        } else if (res && res.data && Array.isArray(res.data)) {
          list = res.data;
        } else {
          console.warn('Unexpected response format:', res);
        }

        // Filter out the currently logged-in user
        if (this.currentUsername && list.length > 0) {
          this.userList = list.filter((u: any) => u.userName?.toLowerCase() !== this.currentUsername.toLowerCase());
        } else {
          this.userList = list;
        }

        this.cd.detectChanges();
      },
      error: (err: any) => {
        console.error('Error fetching users:', err);
      }
    });
  }

  onEdit(user: any) {
    this.selectedUser = { ...user };
    // Ensure isActive is a boolean
    this.selectedUser.isActive = !!this.selectedUser.isActive;
    this.isCreate = false;
    this.formErrors = {};
    this.showPassword = false;
    this.isModalOpen = true;
  }

  onDelete(user: any) {
    if (confirm(`Are you sure you want to delete user: ${user.name}?`)) {
      this.authService.deleteUser(user.id).subscribe({
        next: (res: any) => {
          alert('User deleted successfully.');
          this.getAllUsers(); // Refresh list
        },
        error: (err: any) => {
          console.error('Error deleting user:', err);
          alert('Failed to delete user. Please try again.');
        }
      });
    }
  }

  onCreate() {
    this.selectedUser = {
      name: '',
      userName: '',
      email: '',
      password: '',
      phoneno: '',
      age: null,
      place: '',
      role: 3,
      isActive: false,
      active: false,
      isAdmin: false,
      admin: false
    };
    this.isCreate = true;
    this.formErrors = {};
    this.showPassword = false;
    this.isModalOpen = true;
  }

  onCloseModal() {
    this.isModalOpen = false;
    this.selectedUser = {};
    this.formErrors = {};
    this.showPassword = false;
  }

  validateForm(): boolean {
    const errors: any = {};
    const u = this.selectedUser;

    if (!u.name || u.name.trim() === '') {
      errors['name'] = 'Name is required.';
    } else if (u.name.trim().length < 2) {
      errors['name'] = 'Name must be at least 2 characters.';
    }

    if (!u.userName || u.userName.trim() === '') {
      errors['userName'] = 'Username is required.';
    } else if (u.userName.trim().length < 3) {
      errors['userName'] = 'Username must be at least 3 characters.';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!u.email || u.email.trim() === '') {
      errors['email'] = 'Email is required.';
    } else if (!emailPattern.test(u.email.trim())) {
      errors['email'] = 'Enter a valid email address.';
    }

    if (this.isCreate || u.password) {
      if (!u.password || u.password.trim() === '') {
        errors['password'] = 'Password is required.';
      } else if (u.password.trim().length < 5) {
        errors['password'] = 'Password must be at least 5 characters.';
      }
    }

    const phonePattern = /^[0-9]{7,15}$/;
    if (!u.phoneno || u.phoneno.toString().trim() === '') {
      errors['phoneno'] = 'Phone number is required.';
    } else if (!phonePattern.test(u.phoneno.toString().trim())) {
      errors['phoneno'] = 'Enter a valid phone number (7-15 digits).';
    }

    if (u.age === null || u.age === undefined || u.age === '') {
      errors['age'] = 'Age is required.';
    } else if (isNaN(Number(u.age)) || Number(u.age) < 1 || Number(u.age) > 120) {
      errors['age'] = 'Enter a valid age between 1 and 120.';
    }

    if (!u.place || u.place.trim() === '') {
      errors['place'] = 'Place is required.';
    }

    if (!u.role) {
      errors['role'] = 'Role is required.';
    }

    this.formErrors = errors;
    return Object.keys(errors).length === 0;
  }

  onSave() {
    if (!this.validateForm()) {
      return;
    }

    // Sync active with isActive
    this.selectedUser.active = this.selectedUser.isActive;

    this.authService.signup(this.selectedUser).subscribe({
      next: (res: any) => {
        alert(this.isCreate ? 'User created successfully!' : 'User updated successfully!');
        this.getAllUsers();
        this.onCloseModal();
      },
      error: (err: any) => {
        console.error('Error saving user:', err);
        alert('Failed to save user. Please try again.');
      }
    });
  }
}
