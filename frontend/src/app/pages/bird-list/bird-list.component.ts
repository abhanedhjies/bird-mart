// ============================================
// Bird List Page Component
// Browse and filter birds
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { BirdService } from '../../services/bird.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Bird } from '../../models/models';

@Component({
  selector: 'app-bird-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container page">
      <div class="page-header">
        <h1><i class="fas fa-feather-alt"></i> Browse Birds</h1>
        <p>Discover beautiful birds from trusted breeders</p>
      </div>

      <!-- Filters -->
      <div class="filters-bar">
        <div class="filter-group">
          <input type="text" class="form-control" placeholder="Search birds..."
                 [(ngModel)]="filters.search" (keyup.enter)="loadBirds()">
        </div>
        <div class="filter-group">
          <select class="form-control" [(ngModel)]="filters.breed" (change)="loadBirds()">
            <option value="">All Breeds</option>
            <option *ngFor="let breed of breeds" [value]="breed">{{ breed }}</option>
          </select>
        </div>
        <div class="filter-group">
          <input type="text" class="form-control" placeholder="Filter by location..."
                 [(ngModel)]="filters.location" (keyup.enter)="loadBirds()">
        </div>
        <button class="btn btn-outline btn-sm" (click)="sortByLocation()">
          <i class="fas fa-map-marker-alt"></i> Near Me
        </button>
        <button class="btn btn-primary btn-sm" (click)="loadBirds()">
          <i class="fas fa-search"></i> Search
        </button>
        <button class="btn btn-sm" style="background:#eee;color:#555" (click)="clearFilters()">
          Clear
        </button>
      </div>

      <!-- Results info -->
      <div class="results-info" *ngIf="!loading">
        <span>{{ total }} birds found</span>
      </div>

      <!-- Birds Grid -->
      <div class="birds-grid" *ngIf="birds.length > 0">
        <div class="bird-card card" *ngFor="let bird of birds">
          <a [routerLink]="['/birds', bird.id]" class="bird-link">
            <div class="bird-image">
              <img [src]="bird.image || 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400'" [alt]="bird.name">
              <span class="bird-price">{{ bird.price | currency:'INR' }}</span>
            </div>
            <div class="bird-info">
              <h3>{{ bird.name }}</h3>
              <p class="bird-breed"><i class="fas fa-feather"></i> {{ bird.breed }}</p>
              <p class="bird-location"><i class="fas fa-map-marker-alt"></i> {{ bird.location || 'Unknown' }}</p>
            </div>
          </a>
          <div class="bird-actions">
            <span class="seller-info">
              {{ bird.seller_name }}
              <i class="fas fa-check-circle verified" *ngIf="bird.seller_verified"></i>
            </span>
            <button class="btn btn-primary btn-sm" (click)="addToCart(bird.id)"
                    *ngIf="authService.isLoggedIn">
              <i class="fas fa-cart-plus"></i> Add
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="birds.length === 0 && !loading">
        <i class="fas fa-search"></i>
        <p>No birds found matching your criteria.</p>
        <button class="btn btn-outline" (click)="clearFilters()">Clear Filters</button>
      </div>

      <!-- Loading -->
      <div class="loading" *ngIf="loading">
        <i class="fas fa-spinner fa-spin"></i> Loading birds...
      </div>

      <!-- Pagination -->
      <div class="pagination" *ngIf="totalPages > 1">
        <button class="btn btn-sm" [disabled]="currentPage <= 1" (click)="goToPage(currentPage - 1)">
          <i class="fas fa-chevron-left"></i> Previous
        </button>
        <span class="page-info">Page {{ currentPage }} of {{ totalPages }}</span>
        <button class="btn btn-sm" [disabled]="currentPage >= totalPages" (click)="goToPage(currentPage + 1)">
          Next <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <!-- Success message -->
      <div class="toast" *ngIf="toastMessage">
        <i class="fas fa-check-circle"></i> {{ toastMessage }}
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .page-header {
      margin-bottom: 24px;
    }
    .page-header h1 {
      font-size: 28px;
      color: var(--text-dark);
    }
    .page-header h1 i { color: var(--primary); }
    .page-header p { color: var(--text-light); font-size: 14px; }

    .filters-bar {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 20px;
      background: white;
      padding: 16px;
      border-radius: 8px;
      box-shadow: var(--shadow);
    }
    .filter-group { flex: 1; min-width: 160px; }
    .results-info {
      margin-bottom: 16px;
      font-size: 14px;
      color: var(--text-light);
    }

    .birds-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 20px;
    }
    .bird-card { overflow: hidden; }
    .bird-link { color: inherit; }
    .bird-image {
      position: relative;
      height: 180px;
      overflow: hidden;
    }
    .bird-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }
    .bird-card:hover .bird-image img { transform: scale(1.05); }
    .bird-price {
      position: absolute;
      top: 10px;
      right: 10px;
      background: var(--primary);
      color: white;
      padding: 3px 10px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 13px;
    }
    .bird-info { padding: 14px; }
    .bird-info h3 { font-size: 16px; margin-bottom: 4px; }
    .bird-breed, .bird-location {
      font-size: 12px;
      color: var(--text-light);
      margin-bottom: 2px;
    }
    .bird-breed i, .bird-location i {
      width: 14px;
      color: var(--primary);
    }
    .bird-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      border-top: 1px solid var(--border);
    }
    .seller-info { font-size: 12px; color: var(--text-light); }
    .verified { color: var(--info); margin-left: 3px; }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i { font-size: 48px; margin-bottom: 16px; }

    .loading {
      text-align: center;
      padding: 40px;
      color: var(--text-light);
    }

    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin-top: 32px;
    }
    .page-info { font-size: 14px; color: var(--text-medium); }

    .toast {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: var(--success);
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      font-size: 14px;
      z-index: 1000;
      animation: slideUp 0.3s ease;
    }
    @keyframes slideUp {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `]
})
export class BirdListComponent implements OnInit {
  birds: Bird[] = [];
  breeds: string[] = [];
  filters: any = { search: '', breed: '', location: '' };
  total = 0;
  currentPage = 1;
  totalPages = 1;
  loading = true;
  toastMessage = '';

  constructor(
    private birdService: BirdService,
    private cartService: CartService,
    public authService: AuthService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Get search query from URL
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.filters.search = params['search'];
      }
      this.loadBirds();
    });

    // Load breeds for filter dropdown
    this.birdService.getBreeds().subscribe({
      next: (res) => this.breeds = res.breeds,
      error: () => {}
    });
  }

  loadBirds() {
    this.loading = true;
    this.birdService.getAllBirds({
      ...this.filters,
      page: this.currentPage,
      limit: 20
    }).subscribe({
      next: (res) => {
        this.birds = res.birds;
        this.total = res.total;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  sortByLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          this.filters.sortByDistance = true;
          this.filters.lat = pos.coords.latitude;
          this.filters.lng = pos.coords.longitude;
          this.loadBirds();
        },
        () => {
          this.showToast('Could not detect location');
        }
      );
    }
  }

  addToCart(birdId: string) {
    this.cartService.addToCart(birdId).subscribe({
      next: () => {
        this.showToast('Added to cart!');
        // Refresh cart count
        if (this.authService.currentUser) {
          this.cartService.getCart(this.authService.currentUser.id).subscribe();
        }
      },
      error: (err) => {
        this.showToast(err.error?.error || 'Failed to add to cart');
      }
    });
  }

  clearFilters() {
    this.filters = { search: '', breed: '', location: '' };
    this.currentPage = 1;
    this.loadBirds();
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadBirds();
  }

  showToast(message: string) {
    this.toastMessage = message;
    setTimeout(() => this.toastMessage = '', 3000);
  }
}
