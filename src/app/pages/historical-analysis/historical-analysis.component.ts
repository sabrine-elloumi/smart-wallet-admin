import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { HistoricalService, HistoricalProfile, PageResponse } from '../../services/historical.service';

@Component({
  selector: 'app-historical-analysis',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Analyse historique (45 000 transactions)</h1>
          <p class="page-subtitle">Profils clients issus de l'analyse ETL des données historiques</p>
        </div>
        <div class="stats-badge">
          <mat-icon>analytics</mat-icon>
          <span>{{ total }} profils analysés</span>
        </div>
      </div>

      <div class="filters">
        <mat-form-field appearance="outline" class="filter">
          <mat-label>Filtrer par profil</mat-label>
          <mat-select [(ngModel)]="selectedProfil" (selectionChange)="filterByProfil()">
            <mat-option value="">Tous</mat-option>
            <mat-option value="Premium">Premium</mat-option>
            <mat-option value="Gros dépensier actif">Gros dépensier actif</mat-option>
            <mat-option value="Client régulier">Client régulier</mat-option>
          </mat-select>
        </mat-form-field>

        <button class="refresh-btn" (click)="loadProfiles()">
          <mat-icon>refresh</mat-icon>
          Actualiser
        </button>
      </div>

      <div class="stats-cards" *ngIf="stats">
        <div class="stat-card" *ngFor="let item of stats.byProfil | keyvalue">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.key }}</div>
        </div>
      </div>

      <div class="card">
        <div class="loading" *ngIf="loading">
          <mat-spinner diameter="30"></mat-spinner>
        </div>

        <table mat-table [dataSource]="profiles" class="historical-table" *ngIf="!loading">
          <ng-container matColumnDef="clientId">
            <th mat-header-cell *matHeaderCellDef>ID Client</th>
            <td mat-cell *matCellDef="let p">{{ p.clientId | slice:0:8 }}...<\/td>
          <\/ng-container>

          <ng-container matColumnDef="profil">
            <th mat-header-cell *matHeaderCellDef>Profil<\/th>
            <td mat-cell *matCellDef="let p">
              <span class="profil-badge" 
                    [class.premium]="p.profil === 'Premium'"
                    [class.gros]="p.profil === 'Gros dépensier actif'"
                    [class.regulier]="p.profil === 'Client régulier'">
                {{ p.profil }}
              <\/span>
            <\/td>
          <\/ng-container>

          <ng-container matColumnDef="montantTotal">
            <th mat-header-cell *matHeaderCellDef>Montant total<\/th>
            <td mat-cell *matCellDef="let p">{{ p.montantTotal | number:'1.0-0' }} TND<\/td>
          <\/ng-container>

          <ng-container matColumnDef="nbTransactions">
            <th mat-header-cell *matHeaderCellDef>Transactions<\/th>
            <td mat-cell *matCellDef="let p">{{ p.nbTransactions }}<\/td>
          <\/ng-container>

          <ng-container matColumnDef="montantMoyen">
            <th mat-header-cell *matHeaderCellDef>Montant moyen<\/th>
            <td mat-cell *matCellDef="let p">{{ p.montantMoyen | number:'1.2-2' }} TND<\/td>
          <\/ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"><\/tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"><\/tr>
        <\/table>

        <mat-paginator
          [length]="total"
          [pageSize]="pageSize"
          [pageSizeOptions]="[10, 20, 50, 100]"
          (page)="onPageChange($event)">
        <\/mat-paginator>
      <\/div>
    <\/div>
  `,
  styles: [`
    .page { max-width: 1400px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .page-title { font-size: 24px; font-weight: 800; margin: 0 0 4px 0; }
    .page-subtitle { font-size: 13px; color: #64748b; margin: 0; }
    .stats-badge { display: flex; align-items: center; gap: 8px; background: #4338ca; color: white; padding: 8px 16px; border-radius: 20px; font-weight: 700; }
    .filters { display: flex; gap: 16px; margin-bottom: 24px; align-items: center; }
    .filter { width: 250px; }
    .refresh-btn { background: #312e81; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; display: flex; align-items: center; gap: 8px; font-weight: 600; }
    .stats-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-card { background: white; border-radius: 12px; padding: 16px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
    .stat-value { font-size: 28px; font-weight: 800; color: #312e81; }
    .stat-label { font-size: 12px; color: #64748b; margin-top: 4px; }
    .card { background: white; border-radius: 16px; padding: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.05); }
    .loading { display: flex; justify-content: center; padding: 40px; }
    .historical-table { width: 100%; }
    .profil-badge { padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
    .profil-badge.premium { background: #fef3c7; color: #d97706; }
    .profil-badge.gros { background: #fee2e2; color: #dc2626; }
    .profil-badge.regulier { background: #d1fae5; color: #059669; }
  `]
})
export class HistoricalAnalysisComponent implements OnInit {
  private historicalService = inject(HistoricalService);

  profiles: HistoricalProfile[] = [];
  loading = true;
  total = 0;
  pageSize = 20;
  pageIndex = 0;
  selectedProfil = '';
  stats: any = null;

  displayedColumns = ['clientId', 'profil', 'montantTotal', 'nbTransactions', 'montantMoyen'];

  ngOnInit(): void {
    console.log('Component chargé - test API direct');
    
    // Test direct avec fetch
    const token = localStorage.getItem('admin_jwt');
    fetch('http://localhost:8080/admin/historical/stats', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => console.log('Test direct fetch:', data))
    .catch(err => console.error('Erreur fetch:', err));
    
    this.loadStats();
    this.loadProfiles();
  }

  loadStats(): void {
    this.historicalService.getStats().subscribe({
      next: (data) => {
        console.log('Stats reçues:', data);
        this.stats = data;
        this.total = data.total || 0;
      },
      error: (err) => console.error('Erreur stats:', err)
    });
  }

  loadProfiles(): void {
    this.loading = true;
    this.historicalService.getProfiles(this.pageIndex, this.pageSize).subscribe({
      next: (data: PageResponse<HistoricalProfile>) => {
        console.log('Données reçues:', data);
        this.profiles = data.content || [];
        this.total = data.totalElements || 0;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement:', err);
        this.loading = false;
      }
    });
  }

  filterByProfil(): void {
    if (this.selectedProfil) {
      this.loading = true;
      this.historicalService.getProfilesByProfil(this.selectedProfil).subscribe({
        next: (data: HistoricalProfile[]) => {
          this.profiles = data || [];
          this.total = this.profiles.length;
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur filtre:', err);
          this.loading = false;
        }
      });
    } else {
      this.loadProfiles();
    }
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadProfiles();
  }
}