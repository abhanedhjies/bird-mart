// ============================================
// Home Page Component
// Landing page with featured birds
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BirdService } from '../../services/bird.service';
import { Bird } from '../../models/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <!-- Hero Section -->
    <section class="hero">
      <div class="container hero-content">
        <h1>Find Your Perfect <span>Feathered</span> Companion</h1>
        <p>Connect with trusted bird breeders from around the world. Buy, sell, and discover beautiful birds.</p>
        <div class="hero-search">
          <input type="text" [(ngModel)]="searchQuery" placeholder="Search by bird name or breed..."
                 class="hero-search-input" (keyup.enter)="search()">
          <button class="btn btn-primary btn-lg" (click)="search()">
            <i class="fas fa-search"></i> Search
          </button>
        </div>
        <div class="hero-stats">
          <div class="stat"><i class="fas fa-dove"></i><span>500+</span> Birds Listed</div>
          <div class="stat"><i class="fas fa-users"></i><span>200+</span> Breeders</div>
          <div class="stat"><i class="fas fa-map-marker-alt"></i><span>50+</span> Locations</div>
        </div>
      </div>
    </section>

    <!-- Featured Birds -->
    <section class="container section">
      <div class="section-header">
        <h2>Featured Birds</h2>
        <a routerLink="/birds" class="btn btn-outline btn-sm">View All <i class="fas fa-arrow-right"></i></a>
      </div>

      <div class="birds-grid" *ngIf="featuredBirds.length > 0">
        <div class="bird-card card" *ngFor="let bird of featuredBirds">
          <div class="bird-image">
            <img [src]="bird.image || 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=400'" [alt]="bird.name">
            <span class="bird-price">{{ bird.price | currency:'INR' }}</span>
          </div>
          <div class="bird-info">
            <h3>{{ bird.name }}</h3>
            <p class="bird-breed"><i class="fas fa-feather"></i> {{ bird.breed }}</p>
            <p class="bird-location"><i class="fas fa-map-marker-alt"></i> {{ bird.location || 'Unknown' }}</p>
            <div class="bird-footer">
              <span class="seller-name">
                {{ bird.seller_name }}
                <i class="fas fa-check-circle verified" *ngIf="bird.seller_verified"></i>
              </span>
              <a [routerLink]="['/birds', bird.id]" class="btn btn-primary btn-sm">View Details</a>
            </div>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="featuredBirds.length === 0 && !loading">
        <i class="fas fa-dove"></i>
        <p>No birds listed yet. Be the first to sell!</p>
        <a routerLink="/register" class="btn btn-primary">Get Started</a>
      </div>

      <div class="loading" *ngIf="loading">
        <i class="fas fa-spinner fa-spin"></i> Loading birds...
      </div>
    </section>

    <!-- How It Works -->
    <section class="how-it-works">
      <div class="container">
        <h2 class="text-center">How It Works</h2>
        <div class="steps">
          <div class="step">
            <div class="step-icon"><i class="fas fa-user-plus"></i></div>
            <h3>Create Account</h3>
            <p>Sign up as a buyer or breeder in seconds.</p>
          </div>
          <div class="step">
            <div class="step-icon"><i class="fas fa-search"></i></div>
            <h3>Browse Birds</h3>
            <p>Search, filter, and find birds from verified breeders.</p>
          </div>
          <div class="step">
            <div class="step-icon"><i class="fas fa-shopping-cart"></i></div>
            <h3>Add to Cart</h3>
            <p>Select your favorites and add them to your cart.</p>
          </div>
          <div class="step">
            <div class="step-icon"><i class="fas fa-check-circle"></i></div>
            <h3>Place Order</h3>
            <p>Complete your purchase with secure checkout.</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #1b5e20 0%, #2e7d32 50%, #388e3c 100%);
      color: white;
      padding: 80px 0;
      text-align: center;
    }
    .hero h1 {
      font-size: 42px;
      font-weight: 700;
      margin-bottom: 16px;
    }
    .hero h1 span { color: #fdd835; }
    .hero > .hero-content > p {
      font-size: 18px;
      opacity: 0.9;
      margin-bottom: 32px;
      max-width: 600px;
      margin-left: auto;
      margin-right: auto;
    }
    .hero-search {
      display: flex;
      gap: 12px;
      max-width: 550px;
      margin: 0 auto 32px;
    }
    .hero-search-input {
      flex: 1;
      padding: 14px 20px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      font-family: 'Poppins', sans-serif;
    }
    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 40px;
    }
    .stat {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      opacity: 0.9;
    }
    .stat span { font-weight: 600; }

    .section { padding: 48px 0; }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .section-header h2 {
      font-size: 28px;
      color: var(--text-dark);
    }

    .birds-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
      gap: 24px;
    }
    .bird-card { cursor: pointer; }
    .bird-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }
    .bird-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s;
    }
    .bird-card:hover .bird-image img {
      transform: scale(1.05);
    }
    .bird-price {
      position: absolute;
      top: 12px;
      right: 12px;
      background: var(--primary);
      color: white;
      padding: 4px 12px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
    }
    .bird-info {
      padding: 16px;
    }
    .bird-info h3 {
      font-size: 18px;
      margin-bottom: 6px;
      color: var(--text-dark);
    }
    .bird-breed, .bird-location {
      font-size: 13px;
      color: var(--text-light);
      margin-bottom: 4px;
    }
    .bird-breed i, .bird-location i {
      width: 16px;
      color: var(--primary);
    }
    .bird-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .seller-name {
      font-size: 13px;
      color: var(--text-medium);
    }
    .verified {
      color: var(--info);
      margin-left: 4px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i {
      font-size: 48px;
      margin-bottom: 16px;
      color: var(--border);
    }

    .loading {
      text-align: center;
      padding: 40px;
      color: var(--text-light);
      font-size: 16px;
    }

    .how-it-works {
      background: white;
      padding: 60px 0;
    }
    .how-it-works h2 {
      font-size: 28px;
      margin-bottom: 40px;
      color: var(--text-dark);
    }
    .text-center { text-align: center; }
    .steps {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 32px;
    }
    .step {
      text-align: center;
      padding: 24px;
    }
    .step-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: #e8f5e9;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }
    .step-icon i {
      font-size: 24px;
      color: var(--primary);
    }
    .step h3 {
      font-size: 16px;
      margin-bottom: 8px;
    }
    .step p {
      font-size: 13px;
      color: var(--text-light);
    }

    @media (max-width: 768px) {
      .hero h1 { font-size: 28px; }
      .hero-search { flex-direction: column; }
      .hero-stats { flex-direction: column; gap: 12px; }
      .steps { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class HomeComponent implements OnInit {
  featuredBirds: Bird[] = [];
  searchQuery = '';
  loading = true;

  constructor(private birdService: BirdService) {}

  ngOnInit() {
    this.birdService.getFeaturedBirds().subscribe({
      next: (res) => {
        this.featuredBirds = res.birds;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  search() {
    if (this.searchQuery.trim()) {
      window.location.href = `/birds?search=${encodeURIComponent(this.searchQuery)}`;
    }
  }
}
