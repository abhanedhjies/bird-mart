// ============================================
// Footer Component
// ============================================

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="footer">
      <div class="container footer-content">
        <div class="footer-brand">
          <h3><i class="fas fa-dove"></i> BirdMart</h3>
          <p>Connecting bird breeders and enthusiasts worldwide.</p>
        </div>
        <div class="footer-links">
          <h4>Quick Links</h4>
          <a href="/birds">Browse Birds</a>
          <a href="/register">Become a Seller</a>
        </div>
        <div class="footer-links">
          <h4>Support</h4>
          <a href="#">Help Center</a>
          <a href="#">Contact Us</a>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="container">
          <p>&copy; 2026 BirdMart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: #1a1a2e;
      color: #ccc;
      margin-top: 60px;
    }
    .footer-content {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 40px;
      padding: 40px 20px;
    }
    .footer-brand h3 {
      color: white;
      font-size: 20px;
      margin-bottom: 8px;
    }
    .footer-brand h3 i { color: var(--primary-light); }
    .footer-brand p { font-size: 14px; }
    .footer-links h4 {
      color: white;
      margin-bottom: 12px;
      font-size: 16px;
    }
    .footer-links a {
      display: block;
      color: #aaa;
      font-size: 14px;
      margin-bottom: 8px;
      transition: color 0.3s;
    }
    .footer-links a:hover { color: var(--primary-light); }
    .footer-bottom {
      border-top: 1px solid #333;
      padding: 16px 0;
      text-align: center;
      font-size: 13px;
    }
    @media (max-width: 768px) {
      .footer-content {
        grid-template-columns: 1fr;
        gap: 24px;
      }
    }
  `]
})
export class FooterComponent {}
