// ============================================
// Bird Service
// Handles bird listing API calls
// ============================================

import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bird, BirdsResponse } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BirdService {
  private apiUrl = environment.apiUrl + '/birds';

  constructor(private http: HttpClient) {}

  getAllBirds(filters: any = {}): Observable<BirdsResponse> {
    let params = new HttpParams();
    if (filters.breed) params = params.set('breed', filters.breed);
    if (filters.location) params = params.set('location', filters.location);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.page) params = params.set('page', filters.page.toString());
    if (filters.limit) params = params.set('limit', filters.limit.toString());
    if (filters.sortByDistance) {
      params = params.set('sortByDistance', 'true');
      params = params.set('lat', filters.lat?.toString() || '0');
      params = params.set('lng', filters.lng?.toString() || '0');
    }
    return this.http.get<BirdsResponse>(`${this.apiUrl}/all`, { params });
  }

  getFeaturedBirds(): Observable<{ birds: Bird[] }> {
    return this.http.get<{ birds: Bird[] }>(`${this.apiUrl}/featured`);
  }

  getBirdById(id: string): Observable<{ bird: Bird }> {
    return this.http.get<{ bird: Bird }>(`${this.apiUrl}/${id}`);
  }

  getBreeds(): Observable<{ breeds: string[] }> {
    return this.http.get<{ breeds: string[] }>(`${this.apiUrl}/breeds`);
  }

  addBird(formData: FormData): Observable<{ message: string; bird: Bird }> {
    return this.http.post<{ message: string; bird: Bird }>(`${this.apiUrl}/add`, formData);
  }

  updateBird(id: string, formData: FormData): Observable<{ message: string; bird: Bird }> {
    return this.http.put<{ message: string; bird: Bird }>(`${this.apiUrl}/${id}`, formData);
  }

  deleteBird(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
