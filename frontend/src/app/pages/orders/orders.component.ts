// ============================================
// Orders Page Component
// View user's order history
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Order } from '../../models/models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container page">
      <h1><i class="fas fa-box"></i> My Orders</h1>

      <div class="orders-list" *ngIf="orders.length > 0">
        <div class="order-card" *ngFor="let order of orders">
          <div class="order-header">
            <div>
              <span class="order-id">Order #{{ order.id.slice(0, 8) }}</span>
              <span class="order-date">{{ order.created_at | date:'medium' }}</span>
            </div>
            <span class="badge" [ngClass]="{
              'badge-warning': order.status === 'pending',
              'badge-info': order.status === 'confirmed' || order.status === 'shipped',
              'badge-success': order.status === 'delivered',
              'badge-danger': order.status === 'cancelled'
            }">{{ order.status | titlecase }}</span>
          </div>

          <div class="order-items">
            <div class="order-item" *ngFor="let item of order.items">
              <div class="item-image">
                <img [src]="item.bird_image || 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=100'" alt="">
              </div>
              <div class="item-details">
                <strong>{{ item.bird_name || 'Bird' }}</strong>
                <span>Qty: {{ item.quantity }} × {{ item.price | currency:'INR' }}</span>
              </div>
            </div>
          </div>

          <div class="order-footer">
            <div>
              <span class="payment-badge" [ngClass]="{
                'badge-success': order.payment_status === 'paid',
                'badge-warning': order.payment_status === 'unpaid'
              }">
                {{ order.payment_status | titlecase }}
              </span>
            </div>
            <div class="order-total">
              Total: <strong>{{ order.total | currency:'INR' }}</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="orders.length === 0 && !loading">
        <i class="fas fa-box-open"></i>
        <h3>No orders yet</h3>
        <p>Start shopping to see your orders here.</p>
        <a routerLink="/birds" class="btn btn-primary">Browse Birds</a>
      </div>

      <div class="loading" *ngIf="loading">
        <i class="fas fa-spinner fa-spin"></i> Loading orders...
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 32px 20px; }
    .page h1 { font-size: 28px; color: var(--text-dark); margin-bottom: 24px; }
    .page h1 i { color: var(--primary); }

    .orders-list {
      max-width: 800px;
    }

    .order-card {
      background: white;
      border-radius: 12px;
      box-shadow: var(--shadow);
      margin-bottom: 16px;
      overflow: hidden;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: var(--bg-light);
      border-bottom: 1px solid var(--border);
    }
    .order-id { font-weight: 600; font-size: 14px; margin-right: 12px; }
    .order-date { font-size: 13px; color: var(--text-light); }

    .order-items {
      padding: 16px 20px;
    }
    .order-item {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 10px;
    }
    .item-image {
      width: 50px;
      height: 50px;
      border-radius: 6px;
      overflow: hidden;
    }
    .item-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .item-details {
      display: flex;
      flex-direction: column;
      font-size: 14px;
    }
    .item-details span { font-size: 12px; color: var(--text-light); }

    .order-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px;
      border-top: 1px solid var(--border);
    }
    .order-total {
      font-size: 16px;
      color: var(--text-dark);
    }
    .payment-badge {
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 12px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }
    .empty-state i { font-size: 48px; margin-bottom: 16px; color: var(--border); }
    .empty-state h3 { color: var(--text-dark); margin-bottom: 8px; }
    .loading { text-align: center; padding: 40px; color: var(--text-light); }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;

  constructor(
    private orderService: OrderService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser;
    if (user) {
      this.orderService.getUserOrders(user.id).subscribe({
        next: (res) => {
          this.orders = res.orders;
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
  }
}
