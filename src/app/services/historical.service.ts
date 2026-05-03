import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface HistoricalProfile {
  clientId: string;
  profil: string;
  montantTotal: number;
  nbTransactions: number;
  montantMoyen: number;
  importedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({ providedIn: 'root' })
export class HistoricalService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  getProfiles(page: number = 0, size: number = 20): Observable<PageResponse<HistoricalProfile>> {
    const url = `${this.baseUrl}/admin/historical/profiles?page=${page}&size=${size}`;
    console.log('Appel API getProfiles:', url);
    return this.http.get<PageResponse<HistoricalProfile>>(url);
  }

  getProfilesByProfil(profil: string): Observable<HistoricalProfile[]> {
    const url = `${this.baseUrl}/admin/historical/profiles/profil/${profil}`;
    console.log('Appel API getProfilesByProfil:', url);
    return this.http.get<HistoricalProfile[]>(url);
  }

  getStats(): Observable<any> {
    const url = `${this.baseUrl}/admin/historical/stats`;
    console.log('Appel API getStats:', url);
    return this.http.get(url);
  }
}