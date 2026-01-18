import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
  authService = inject(AuthService);
  router = inject(Router);

  signupObj = {
    name: '',
    age: '',
    place: '',
    phoneno: '',
    email: '',
    userName: '',
    password: '',
    role: 1
  };

  onSignup() {
    this.authService.signup(this.signupObj).subscribe({
      next: (res: any) => {
        alert('Signup Success');
        this.router.navigateByUrl('/login');
      },
      error: (err: any) => {
        console.error(err);
        alert('Signup Failed');
      }
    })
  }
}
