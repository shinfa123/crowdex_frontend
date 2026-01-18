import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

  onLogin() {
    // Clear any old token before login
    localStorage.removeItem('jwtToken');

    this.authService.login(this.loginObj).subscribe({
      next: (res: any) => {
        console.log('Login Response:', res);

        // Store the new JWT token
        if (res.jwt) {
          this.authService.setToken(res.jwt);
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
