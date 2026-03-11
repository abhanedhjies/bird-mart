// ============================================
// Register Page Component
// ============================================

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <i class="fas fa-dove"></i>
          <h2>Create Account</h2>
          <p>Join the BirdMart community</p>
        </div>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
        <div class="alert alert-success" *ngIf="success">{{ success }}</div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">Full Name</label>
            <input type="text" id="name" class="form-control" [(ngModel)]="data.name"
                   name="name" placeholder="Enter your full name" required>
          </div>

          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" class="form-control" [(ngModel)]="data.email"
                   name="email" placeholder="Enter your email" required>
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" class="form-control" [(ngModel)]="data.password"
                   name="password" placeholder="Min 6 characters" required>
          </div>

          <div class="form-group">
            <label for="role">I am a</label>
            <select id="role" class="form-control" [(ngModel)]="data.role" name="role">
              <option value="buyer">Buyer</option>
              <option value="breeder">Breeder / Seller</option>
            </select>
          </div>

          <div class="form-group">
            <label for="location">Location</label>
            <input type="text" id="location" class="form-control" [(ngModel)]="data.location"
                   name="location" placeholder="City, Country">
          </div>

          <button type="button" class="btn btn-outline btn-sm" style="margin-bottom:12px" (click)="detectLocation()">
            <i class="fas fa-crosshairs"></i> Detect My Location
          </button>

          <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="loading">
            <i class="fas fa-spinner fa-spin" *ngIf="loading"></i>
            {{ loading ? 'Creating Account...' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-footer">
          Already have an account? <a routerLink="/login">Login here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 200px);
      padding: 40px 20px;
    }
    .auth-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
      padding: 40px;
      width: 100%;
      max-width: 420px;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 28px;
    }
    .auth-header i { font-size: 40px; color: var(--primary); margin-bottom: 12px; }
    .auth-header h2 { font-size: 24px; color: var(--text-dark); margin-bottom: 4px; }
    .auth-header p { color: var(--text-light); font-size: 14px; }
    .btn-block { width: 100%; display: block; margin-top: 8px; }
    .auth-footer {
      text-align: center;
      margin-top: 20px;
      font-size: 14px;
      color: var(--text-light);
    }
    .auth-footer a { color: var(--primary); font-weight: 500; }
  `]
})
export class RegisterComponent {
  data = {
    name: '',
    email: '',
    password: '',
    role: 'buyer',
    location: '',
    latitude: null as number | null,
    longitude: null as number | null
  };
  error = '';
  success = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  detectLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.data.latitude = position.coords.latitude;
          this.data.longitude = position.coords.longitude;
          this.data.location = `Lat: ${position.coords.latitude.toFixed(2)}, Lng: ${position.coords.longitude.toFixed(2)}`;
        },
        (error) => {
          this.error = 'Could not detect location. Please enter manually.';
        }
      );
    } else {
      this.error = 'Geolocation is not supported by your browser.';
    }
  }

  onSubmit() {
    if (!this.data.name || !this.data.email || !this.data.password) {
      this.error = 'Please fill in all required fields.';
      return;
    }
    if (this.data.password.length < 6) {
      this.error = 'Password must be at least 6 characters.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService.register(this.data).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created successfully!';
        setTimeout(() => this.router.navigate(['/']), 1500);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Registration failed. Please try again.';
      }
    });
  }
}
