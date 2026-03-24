import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  authService = inject(AuthService);
  router = inject(Router);

  loginObj = {
    username: '',
    password: ''
  };

  showPassword = false;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin(form: NgForm) {
    // Mark all fields touched to show validation errors
    Object.values(form.controls).forEach(ctrl => ctrl.markAsTouched());
    if (form.invalid) return;

    // Clear any old token before login
    localStorage.removeItem('jwtToken');

    this.authService.login(this.loginObj).subscribe({
      next: (res: any) => {
        console.log('Login Response:', res);

        // Store the new JWT token
        if (res.jwt) {
          this.authService.setToken(res.jwt);
          // Persist username and role for session-wide use
          this.authService.setUserInfo(this.loginObj.username, res.userRole || 1, res.userId || res.userid);
          console.log('New JWT token stored successfully');
          this.router.navigateByUrl('/home');
        } else {
          alert('Login failed: No token received');
        }
      },
      error: (err: any) => {
        console.error('Login Error:', err);
        alert('Login Failed: ' + (err.error?.message || 'Invalid credentials'));
      }
    });
  }
}
