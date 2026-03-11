// ============================================
// Add Bird Page Component
// Breeders can list birds for sale
// ============================================

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { BirdService } from '../../services/bird.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-add-bird',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container page">
      <div class="form-card">
        <h1><i class="fas fa-plus-circle"></i> List a Bird for Sale</h1>
        <p class="subtitle">Fill in the details below to list your bird on the marketplace.</p>

        <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
        <div class="alert alert-success" *ngIf="success">{{ success }}</div>

        <form (ngSubmit)="onSubmit()">
          <div class="form-row">
            <div class="form-group">
              <label for="name">Bird Name *</label>
              <input type="text" id="name" class="form-control" [(ngModel)]="bird.name"
                     name="name" placeholder="e.g., Indian Ringneck" required>
            </div>
            <div class="form-group">
              <label for="breed">Breed *</label>
              <input type="text" id="breed" class="form-control" [(ngModel)]="bird.breed"
                     name="breed" placeholder="e.g., Parrot" required>
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" class="form-control" [(ngModel)]="bird.description"
                      name="description" placeholder="Describe the bird, its age, health, temperament..." rows="4"></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="price">Price (INR) *</label>
              <input type="number" id="price" class="form-control" [(ngModel)]="bird.price"
                     name="price" placeholder="e.g., 5000" min="1" required>
            </div>
            <div class="form-group">
              <label for="location">Location</label>
              <input type="text" id="location" class="form-control" [(ngModel)]="bird.location"
                     name="location" placeholder="City, State">
            </div>
          </div>

          <div class="form-group">
            <label for="image">Bird Image</label>
            <input type="file" id="image" class="form-control" (change)="onFileChange($event)"
                   accept="image/jpeg,image/png,image/webp">
            <small class="help-text">JPEG, PNG or WebP. Max 5MB.</small>
          </div>

          <div class="form-group" *ngIf="imagePreview">
            <img [src]="imagePreview" class="image-preview" alt="Preview">
          </div>

          <button type="button" class="btn btn-outline btn-sm" style="margin-bottom: 16px" (click)="detectLocation()">
            <i class="fas fa-crosshairs"></i> Auto-detect Location
          </button>

          <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="loading">
            <i class="fas fa-spinner fa-spin" *ngIf="loading"></i>
            {{ loading ? 'Publishing...' : 'Publish Listing' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .form-card {
      background: white;
      border-radius: 12px;
      padding: 36px;
      max-width: 700px;
      margin: 0 auto;
      box-shadow: var(--shadow);
    }
    .form-card h1 {
      font-size: 24px;
      margin-bottom: 6px;
    }
    .form-card h1 i { color: var(--primary); }
    .subtitle {
      color: var(--text-light);
      font-size: 14px;
      margin-bottom: 24px;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .help-text { font-size: 12px; color: var(--text-light); margin-top: 4px; }
    .image-preview {
      width: 200px;
      height: 150px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    .btn-block { width: 100%; text-align: center; }

    @media (max-width: 600px) {
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class AddBirdComponent {
  bird = {
    name: '',
    breed: '',
    description: '',
    price: null as number | null,
    location: '',
    latitude: null as number | null,
    longitude: null as number | null
  };
  imageFile: File | null = null;
  imagePreview: string | null = null;
  error = '';
  success = '';
  loading = false;

  constructor(
    private birdService: BirdService,
    private authService: AuthService,
    private router: Router
  ) {}

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagePreview = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  detectLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.bird.latitude = pos.coords.latitude;
          this.bird.longitude = pos.coords.longitude;
          this.bird.location = `Lat: ${pos.coords.latitude.toFixed(2)}, Lng: ${pos.coords.longitude.toFixed(2)}`;
        },
        () => { this.error = 'Could not detect location.'; }
      );
    }
  }

  onSubmit() {
    if (!this.bird.name || !this.bird.breed || !this.bird.price) {
      this.error = 'Name, breed, and price are required.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    const formData = new FormData();
    formData.append('name', this.bird.name);
    formData.append('breed', this.bird.breed);
    formData.append('description', this.bird.description);
    formData.append('price', this.bird.price.toString());
    formData.append('location', this.bird.location);
    if (this.bird.latitude) formData.append('latitude', this.bird.latitude.toString());
    if (this.bird.longitude) formData.append('longitude', this.bird.longitude.toString());
    if (this.imageFile) formData.append('image', this.imageFile);

    this.birdService.addBird(formData).subscribe({
      next: (res) => {
        this.loading = false;
        this.success = 'Bird listing published successfully!';
        setTimeout(() => this.router.navigate(['/birds']), 2000);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Failed to publish listing.';
      }
    });
  }
}
