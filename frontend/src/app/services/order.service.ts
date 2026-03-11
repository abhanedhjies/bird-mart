// ============================================
// Order Service
// Handles order API calls
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private apiUrl = environment.apiUrl + '/orders';

  constructor(private http: HttpClient) {}

  createOrder(data: { shippingAddress: string; paymentMethod: string }): Observable<{ message: string; order: Order }> {
    return this.http.post<{ message: string; order: Order }>(`${this.apiUrl}/create`, data);
  }

  getUserOrders(userId: string): Observable<{ orders: Order[] }> {
    return this.http.get<{ orders: Order[] }>(`${this.apiUrl}/${userId}`);
  }

  getOrderById(id: string): Observable<{ order: Order }> {
    return this.http.get<{ order: Order }>(`${this.apiUrl}/detail/${id}`);
  }
}
