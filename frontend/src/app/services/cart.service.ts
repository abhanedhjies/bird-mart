// ============================================
// Cart Service
// Handles shopping cart API calls
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { CartItem } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = environment.apiUrl + '/cart';
  private cartCountSubject = new BehaviorSubject<number>(0);
  public cartCount$ = this.cartCountSubject.asObservable();

  constructor(private http: HttpClient) {}

  addToCart(birdId: string, quantity: number = 1): Observable<any> {
    return this.http.post(`${this.apiUrl}/add`, { birdId, quantity });
  }

  getCart(userId: string): Observable<{ items: CartItem[]; total: number }> {
    return this.http.get<{ items: CartItem[]; total: number }>(`${this.apiUrl}/${userId}`).pipe(
      tap(response => this.cartCountSubject.next(response.items.length))
    );
  }

  updateCartItem(id: string, quantity: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, { quantity });
  }

  removeFromCart(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/remove/${id}`);
  }

  clearCart(): Observable<any> {
    return this.http.delete(`${this.apiUrl}/clear`);
  }

  updateCartCount(count: number): void {
    this.cartCountSubject.next(count);
  }
}
