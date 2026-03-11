// ============================================
// Checkout Page Component
// Complete purchase with shipping details
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models/models';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container page">
      <h1><i class="fas fa-credit-card"></i> Checkout</h1>

      <div class="checkout-grid" *ngIf="items.length > 0 && !orderPlaced">
        <!-- Shipping Info -->
        <div class="checkout-form">
          <h3>Shipping Information</h3>
          <div class="form-group">
            <label for="address">Shipping Address</label>
            <textarea id="address" class="form-control" [(ngModel)]="shippingAddress"
                      placeholder="Enter your full shipping address" rows="3"></textarea>
          </div>

          <h3>Payment Method</h3>
          <div class="payment-options">
            <label class="payment-option" [class.selected]="paymentMethod === 'cod'">
              <input type="radio" name="payment" value="cod" [(ngModel)]="paymentMethod">
              <i class="fas fa-money-bill-wave"></i>
              <div>
                <strong>Cash on Delivery</strong>
                <p>Pay when you receive</p>
              </div>
            </label>
            <label class="payment-option" [class.selected]="paymentMethod === 'stripe'">
              <input type="radio" name="payment" value="stripe" [(ngModel)]="paymentMethod">
              <i class="fab fa-cc-stripe"></i>
              <div>
                <strong>Card Payment</strong>
                <p>Stripe (Coming Soon)</p>
              </div>
            </label>
            <label class="payment-option" [class.selected]="paymentMethod === 'razorpay'">
              <input type="radio" name="payment" value="razorpay" [(ngModel)]="paymentMethod">
              <i class="fas fa-credit-card"></i>
              <div>
                <strong>Razorpay</strong>
                <p>UPI / Cards (Coming Soon)</p>
              </div>
            </label>
          </div>

          <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
        </div>

        <!-- Order Summary -->
        <div class="order-summary">
          <h3>Order Summary</h3>
          <div class="summary-items">
            <div class="summary-item" *ngFor="let item of items">
              <span>{{ item.name }} x {{ item.quantity }}</span>
              <span>{{ item.price * item.quantity | currency:'INR' }}</span>
            </div>
          </div>
          <div class="summary-row">
            <span>Subtotal</span>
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
          <button class="btn btn-primary btn-lg btn-block" (click)="placeOrder()" [disabled]="loading">
            <i class="fas fa-spinner fa-spin" *ngIf="loading"></i>
            {{ loading ? 'Placing Order...' : 'Place Order' }}
          </button>
        </div>
      </div>

      <!-- Order Placed Success -->
      <div class="order-success" *ngIf="orderPlaced">
        <i class="fas fa-check-circle"></i>
        <h2>Order Placed Successfully!</h2>
        <p>Your order has been created. You can track it from your orders page.</p>
        <div class="success-actions">
          <a routerLink="/orders" class="btn btn-primary">View Orders</a>
          <a routerLink="/birds" class="btn btn-outline">Continue Shopping</a>
        </div>
      </div>

      <!-- Empty Cart -->
      <div class="empty-state" *ngIf="items.length === 0 && !loading && !orderPlaced">
        <i class="fas fa-shopping-cart"></i>
        <p>Your cart is empty. Add some birds first!</p>
        <a routerLink="/birds" class="btn btn-primary">Browse Birds</a>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .page h1 { font-size: 28px; color: var(--text-dark); margin-bottom: 24px; }
    .page h1 i { color: var(--primary); }

    .checkout-grid {
      display: grid;
      grid-template-columns: 1fr 360px;
      gap: 32px;
      align-items: start;
    }

    .checkout-form {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: var(--shadow);
    }
    .checkout-form h3 {
      font-size: 18px;
      margin-bottom: 16px;
      color: var(--text-dark);
    }

    .payment-options {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .payment-option {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      border: 2px solid var(--border);
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s;
    }
    .payment-option.selected {
      border-color: var(--primary);
      background: #e8f5e9;
    }
    .payment-option input { display: none; }
    .payment-option i { font-size: 24px; color: var(--primary); }
    .payment-option p { font-size: 12px; color: var(--text-light); margin-top: 2px; }

    .order-summary {
      background: white;
      border-radius: 12px;
      padding: 24px;
      box-shadow: var(--shadow);
      position: sticky;
      top: 80px;
    }
    .order-summary h3 {
      font-size: 18px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .summary-items {
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
      color: var(--text-medium);
      margin-bottom: 6px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 14px;
      color: var(--text-medium);
    }
    .total-row {
      border-top: 2px solid var(--border);
      padding-top: 12px;
      margin-top: 8px;
      font-size: 18px;
      color: var(--text-dark);
    }
    .free { color: var(--success); }
    .btn-block { width: 100%; margin-top: 16px; text-align: center; }

    .order-success {
      text-align: center;
      padding: 60px 20px;
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow);
    }
    .order-success i {
      font-size: 64px;
      color: var(--success);
      margin-bottom: 16px;
    }
    .order-success h2 { margin-bottom: 8px; }
    .order-success p { color: var(--text-light); margin-bottom: 24px; }
    .success-actions { display: flex; gap: 12px; justify-content: center; }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i { font-size: 48px; margin-bottom: 16px; }

    @media (max-width: 768px) {
      .checkout-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  items: CartItem[] = [];
  total = 0;
  shippingAddress = '';
  paymentMethod = 'cod';
  loading = false;
  orderPlaced = false;
  error = '';

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user) {
      this.cartService.getCart(user.id).subscribe({
        next: (res) => {
          this.items = res.items;
          this.total = res.total;
        }
      });
    }
  }

  placeOrder() {
    if (!this.shippingAddress.trim()) {
      this.error = 'Please enter a shipping address.';
      return;
    }

    this.loading = true;
    this.error = '';

    this.orderService.createOrder({
      shippingAddress: this.shippingAddress,
      paymentMethod: this.paymentMethod
    }).subscribe({
      next: () => {
        this.loading = false;
        this.orderPlaced = true;
        this.cartService.updateCartCount(0);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Failed to place order. Please try again.';
      }
    });
  }
}
