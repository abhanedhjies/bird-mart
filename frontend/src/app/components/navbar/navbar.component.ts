// ============================================
// Navbar Component
// Top navigation bar with auth state
// ============================================

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="container nav-container">
        <a routerLink="/" class="nav-brand">
          <i class="fas fa-dove"></i> BirdMart
        </a>

        <div class="nav-search">
          <input type="text" placeholder="Search birds..." class="search-input"
                 (keyup.enter)="onSearch($event)">
          <i class="fas fa-search search-icon"></i>
        </div>

        <div class="nav-links">
          <a routerLink="/birds" routerLinkActive="active" class="nav-link">
            <i class="fas fa-feather-alt"></i> Birds
          </a>

          <ng-container *ngIf="authService.isLoggedIn; else authLinks">
            <a *ngIf="authService.isBreeder || authService.isAdmin"
               routerLink="/add-bird" routerLinkActive="active" class="nav-link">
              <i class="fas fa-plus"></i> Sell Bird
            </a>
            <a routerLink="/cart" routerLinkActive="active" class="nav-link cart-link">
              <i class="fas fa-shopping-cart"></i>
              <span class="cart-badge" *ngIf="cartCount > 0">{{ cartCount }}</span>
            </a>
            <a routerLink="/orders" routerLinkActive="active" class="nav-link">
              <i class="fas fa-box"></i> Orders
            </a>
            <div class="nav-user" (click)="showMenu = !showMenu">
              <i class="fas fa-user-circle"></i>
              <span>{{ authService.currentUser?.name }}</span>
              <div class="dropdown-menu" *ngIf="showMenu">
                <span class="dropdown-role">{{ authService.currentUser?.role | titlecase }}</span>
                <button (click)="logout()" class="dropdown-item">
                  <i class="fas fa-sign-out-alt"></i> Logout
                </button>
              </div>
            </div>
          </ng-container>

          <ng-template #authLinks>
            <a routerLink="/login" routerLinkActive="active" class="nav-link">Login</a>
            <a routerLink="/register" routerLinkActive="active" class="btn btn-primary btn-sm">Register</a>
          </ng-template>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
      position: sticky;
      top: 0;
      z-index: 1000;
      padding: 0 0;
    }
    .nav-container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 64px;
      gap: 20px;
    }
    .nav-brand {
      font-size: 22px;
      font-weight: 700;
      color: var(--primary);
      display: flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .nav-brand i { font-size: 26px; }

    .nav-search {
      flex: 1;
      max-width: 400px;
      position: relative;
    }
    .search-input {
      width: 100%;
      padding: 8px 14px 8px 36px;
      border: 1px solid var(--border);
      border-radius: 20px;
      font-family: 'Poppins', sans-serif;
      font-size: 14px;
      transition: border-color 0.3s;
    }
    .search-input:focus {
      outline: none;
      border-color: var(--primary);
    }
    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-light);
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .nav-link {
      color: var(--text-medium);
      font-size: 14px;
      font-weight: 500;
      transition: color 0.3s;
      display: flex;
      align-items: center;
      gap: 5px;
      white-space: nowrap;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--primary);
    }
    .cart-link {
      position: relative;
    }
    .cart-badge {
      position: absolute;
      top: -8px;
      right: -10px;
      background: var(--danger);
      color: white;
      font-size: 11px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .nav-user {
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      position: relative;
      font-size: 14px;
      font-weight: 500;
      color: var(--text-dark);
      padding: 6px 10px;
      border-radius: 20px;
      transition: background 0.3s;
    }
    .nav-user:hover {
      background: var(--bg-light);
    }
    .nav-user i { font-size: 22px; color: var(--primary); }

    .dropdown-menu {
      position: absolute;
      top: 100%;
      right: 0;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      padding: 8px;
      min-width: 150px;
      z-index: 100;
    }
    .dropdown-role {
      display: block;
      padding: 6px 12px;
      font-size: 12px;
      color: var(--text-light);
      border-bottom: 1px solid var(--border);
      margin-bottom: 4px;
    }
    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 12px;
      border: none;
      background: none;
      font-family: 'Poppins', sans-serif;
      font-size: 14px;
      color: var(--text-dark);
      cursor: pointer;
      border-radius: 4px;
    }
    .dropdown-item:hover {
      background: var(--bg-light);
      color: var(--danger);
    }

    @media (max-width: 768px) {
      .nav-search { display: none; }
      .nav-links { gap: 10px; }
      .nav-link span { display: none; }
    }
  `]
})
export class NavbarComponent implements OnInit {
  showMenu = false;
  cartCount = 0;

  constructor(
    public authService: AuthService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.cartService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });

    // Load cart count if logged in
    if (this.authService.isLoggedIn && this.authService.currentUser) {
      this.cartService.getCart(this.authService.currentUser.id).subscribe();
    }
  }

  onSearch(event: any) {
    const query = event.target.value;
    if (query) {
      window.location.href = `/birds?search=${encodeURIComponent(query)}`;
    }
  }

  logout() {
    this.authService.logout();
    this.showMenu = false;
    window.location.href = '/';
  }
}
