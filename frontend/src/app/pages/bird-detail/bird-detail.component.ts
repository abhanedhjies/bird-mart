// ============================================
// Bird Detail Page Component
// View individual bird listing details
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { BirdService } from '../../services/bird.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Bird } from '../../models/models';

@Component({
  selector: 'app-bird-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container page" *ngIf="bird">
      <div class="back-link">
        <a routerLink="/birds"><i class="fas fa-arrow-left"></i> Back to Birds</a>
      </div>

      <div class="detail-grid">
        <!-- Image -->
        <div class="detail-image">
          <img [src]="bird.image || 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=600'" [alt]="bird.name">
        </div>

        <!-- Info -->
        <div class="detail-info">
          <h1>{{ bird.name }}</h1>
          <div class="detail-breed">
            <i class="fas fa-feather"></i> {{ bird.breed }}
          </div>

          <div class="detail-price">{{ bird.price | currency:'INR' }}</div>

          <div class="detail-meta">
            <div class="meta-item">
              <i class="fas fa-map-marker-alt"></i>
              <span>{{ bird.location || 'Location not specified' }}</span>
            </div>
            <div class="meta-item">
              <i class="fas fa-user"></i>
              <span>
                {{ bird.seller_name }}
                <i class="fas fa-check-circle verified" *ngIf="bird.seller_verified"
                   title="Verified Breeder"></i>
              </span>
            </div>
            <div class="meta-item" *ngIf="bird.seller_location">
              <i class="fas fa-store"></i>
              <span>Seller from {{ bird.seller_location }}</span>
            </div>
          </div>

          <div class="detail-description" *ngIf="bird.description">
            <h3>Description</h3>
            <p>{{ bird.description }}</p>
          </div>

          <div class="detail-actions" *ngIf="bird.available">
            <button class="btn btn-primary btn-lg" (click)="addToCart()"
                    *ngIf="authService.isLoggedIn">
              <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
            <a routerLink="/login" class="btn btn-primary btn-lg" *ngIf="!authService.isLoggedIn">
              <i class="fas fa-sign-in-alt"></i> Login to Buy
            </a>
          </div>

          <div class="alert alert-warning" *ngIf="!bird.available">
            This bird is no longer available.
          </div>

          <div class="alert alert-success" *ngIf="addedToCart">
            <i class="fas fa-check-circle"></i> Successfully added to cart!
          </div>

          <div class="seller-card" *ngIf="bird.seller_verified">
            <i class="fas fa-shield-alt"></i>
            <div>
              <strong>Verified Breeder</strong>
              <p>This seller has been verified by BirdMart.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="loading" *ngIf="loading">
      <i class="fas fa-spinner fa-spin"></i> Loading bird details...
    </div>

    <div class="container page" *ngIf="!bird && !loading">
      <div class="empty-state">
        <i class="fas fa-exclamation-circle"></i>
        <p>Bird not found.</p>
        <a routerLink="/birds" class="btn btn-outline">Back to Birds</a>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .back-link {
      margin-bottom: 20px;
    }
    .back-link a {
      color: var(--primary);
      font-size: 14px;
      font-weight: 500;
    }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .detail-image {
      height: 450px;
      overflow: hidden;
    }
    .detail-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .detail-info {
      padding: 32px 32px 32px 0;
    }
    .detail-info h1 {
      font-size: 28px;
      color: var(--text-dark);
      margin-bottom: 8px;
    }
    .detail-breed {
      color: var(--text-light);
      font-size: 16px;
      margin-bottom: 16px;
    }
    .detail-breed i { color: var(--primary); }

    .detail-price {
      font-size: 32px;
      font-weight: 700;
      color: var(--primary);
      margin-bottom: 20px;
    }

    .detail-meta {
      margin-bottom: 20px;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
      font-size: 14px;
      color: var(--text-medium);
    }
    .meta-item i {
      width: 18px;
      color: var(--primary);
    }
    .verified { color: var(--info); margin-left: 4px; }

    .detail-description {
      margin-bottom: 24px;
    }
    .detail-description h3 {
      font-size: 16px;
      margin-bottom: 8px;
    }
    .detail-description p {
      font-size: 14px;
      color: var(--text-medium);
      line-height: 1.8;
    }

    .detail-actions {
      margin-bottom: 20px;
    }

    .seller-card {
      display: flex;
      align-items: center;
      gap: 12px;
      background: #e3f2fd;
      padding: 14px 18px;
      border-radius: 8px;
      margin-top: 16px;
    }
    .seller-card i {
      font-size: 24px;
      color: var(--info);
    }
    .seller-card p {
      font-size: 13px;
      color: var(--text-medium);
      margin-top: 2px;
    }

    .loading, .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i { font-size: 48px; margin-bottom: 16px; }

    @media (max-width: 768px) {
      .detail-grid {
        grid-template-columns: 1fr;
      }
      .detail-info { padding: 24px; }
      .detail-image { height: 280px; }
    }
  `]
})
export class BirdDetailComponent implements OnInit {
  bird: Bird | null = null;
  loading = true;
  addedToCart = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private birdService: BirdService,
    private cartService: CartService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.birdService.getBirdById(id).subscribe({
        next: (res) => {
          this.bird = res.bird;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  addToCart() {
    if (this.bird) {
      this.cartService.addToCart(this.bird.id).subscribe({
        next: () => {
          this.addedToCart = true;
          if (this.authService.currentUser) {
            this.cartService.getCart(this.authService.currentUser.id).subscribe();
          }
          setTimeout(() => this.addedToCart = false, 3000);
        },
        error: (err) => {
          console.error('Error adding to cart:', err);
        }
      });
    }
  }
}
