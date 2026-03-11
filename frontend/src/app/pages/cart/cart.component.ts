// ============================================
// Cart Page Component
// View and manage shopping cart
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models/models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container page">
      <h1><i class="fas fa-shopping-cart"></i> Shopping Cart</h1>

      <!-- Cart Items -->
      <div class="cart-content" *ngIf="items.length > 0">
        <div class="cart-items">
          <div class="cart-item" *ngFor="let item of items">
            <div class="cart-item-image">
              <img [src]="item.image || 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=200'" [alt]="item.name">
            </div>
            <div class="cart-item-info">
              <h3>
                <a [routerLink]="['/birds', item.bird_id]">{{ item.name }}</a>
              </h3>
              <p class="item-breed">{{ item.breed }}</p>
              <p class="item-location"><i class="fas fa-map-marker-alt"></i> {{ item.location || 'Unknown' }}</p>
              <p class="item-seller">Sold by: {{ item.seller_name }}</p>
            </div>
            <div class="cart-item-qty">
              <button class="qty-btn" (click)="updateQuantity(item.id, item.quantity - 1)"
                      [disabled]="item.quantity <= 1">-</button>
              <span>{{ item.quantity }}</span>
              <button class="qty-btn" (click)="updateQuantity(item.id, item.quantity + 1)">+</button>
            </div>
            <div class="cart-item-price">
              {{ item.price * item.quantity | currency:'INR' }}
            </div>
            <button class="btn-remove" (click)="removeItem(item.id)">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>

        <!-- Cart Summary -->
        <div class="cart-summary">
          <h3>Order Summary</h3>
          <div class="summary-row">
            <span>Items ({{ items.length }})</span>
            <span>{{ total | currency:'INR' }}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span class="free">Free</span>
          </div>
          <div class="summary-row total-row">
            <strong>Total</strong>
            <strong>{{ total | currency:'INR' }}</strong>
          </div>
          <a routerLink="/checkout" class="btn btn-primary btn-lg btn-block">
            Proceed to Checkout
          </a>
          <button class="btn btn-danger btn-sm btn-block" style="margin-top:8px" (click)="clearAll()">
            Clear Cart
          </button>
        </div>
      </div>

      <!-- Empty Cart -->
      <div class="empty-state" *ngIf="items.length === 0 && !loading">
        <i class="fas fa-shopping-cart"></i>
        <h3>Your cart is empty</h3>
        <p>Browse our collection and add some feathered friends!</p>
        <a routerLink="/birds" class="btn btn-primary">Browse Birds</a>
      </div>

      <div class="loading" *ngIf="loading">
        <i class="fas fa-spinner fa-spin"></i> Loading cart...
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .page h1 {
      font-size: 28px;
      color: var(--text-dark);
      margin-bottom: 24px;
    }
    .page h1 i { color: var(--primary); }

    .cart-content {
      display: grid;
      grid-template-columns: 1fr 320px;
      gap: 32px;
      align-items: start;
    }

    .cart-item {
      display: flex;
      align-items: center;
      gap: 16px;
      background: white;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
      box-shadow: var(--shadow);
    }
    .cart-item-image {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
    }
    .cart-item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .cart-item-info {
      flex: 1;
    }
    .cart-item-info h3 {
      font-size: 16px;
      margin-bottom: 4px;
    }
    .cart-item-info h3 a { color: var(--text-dark); }
    .cart-item-info h3 a:hover { color: var(--primary); }
    .item-breed { font-size: 13px; color: var(--text-light); }
    .item-location { font-size: 12px; color: var(--text-light); }
    .item-location i { color: var(--primary); }
    .item-seller { font-size: 12px; color: var(--text-light); }

    .cart-item-qty {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .qty-btn {
      width: 28px;
      height: 28px;
      border: 1px solid var(--border);
      border-radius: 4px;
      background: white;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qty-btn:hover { background: var(--bg-light); }

    .cart-item-price {
      font-size: 16px;
      font-weight: 600;
      color: var(--primary);
      min-width: 80px;
      text-align: right;
    }

    .btn-remove {
      background: none;
      border: none;
      color: var(--text-light);
      cursor: pointer;
      font-size: 16px;
      padding: 4px;
    }
    .btn-remove:hover { color: var(--danger); }

    .cart-summary {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: var(--shadow);
      position: sticky;
      top: 80px;
    }
    .cart-summary h3 {
      font-size: 18px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 14px;
      color: var(--text-medium);
    }
    .total-row {
      border-top: 2px solid var(--border);
      padding-top: 12px;
      margin-top: 12px;
      font-size: 18px;
      color: var(--text-dark);
    }
    .free { color: var(--success); }
    .btn-block { width: 100%; display: block; text-align: center; margin-top: 16px; }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i { font-size: 48px; margin-bottom: 16px; color: var(--border); }
    .empty-state h3 { color: var(--text-dark); margin-bottom: 8px; }
    .loading { text-align: center; padding: 40px; color: var(--text-light); }

    @media (max-width: 768px) {
      .cart-content { grid-template-columns: 1fr; }
      .cart-item { flex-wrap: wrap; }
    }
  `]
})
export class CartComponent implements OnInit {
  items: CartItem[] = [];
  total = 0;
  loading = true;

  constructor(
    private cartService: CartService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    const user = this.authService.currentUser;
    if (user) {
      this.loading = true;
      this.cartService.getCart(user.id).subscribe({
        next: (res) => {
          this.items = res.items;
          this.total = res.total;
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
  }

  updateQuantity(id: string, quantity: number) {
    if (quantity < 1) return;
    this.cartService.updateCartItem(id, quantity).subscribe({
      next: () => this.loadCart()
    });
  }

  removeItem(id: string) {
    this.cartService.removeFromCart(id).subscribe({
      next: () => this.loadCart()
    });
  }

  clearAll() {
    this.cartService.clearCart().subscribe({
      next: () => {
        this.items = [];
        this.total = 0;
        this.cartService.updateCartCount(0);
      }
    });
  }
}
