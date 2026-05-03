import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';

interface AuditLog {
  id: string;
  userId: string | null;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  ipAddress: string;
  status: string;
  timestamp: string;
}

interface Page<T> {
  content: T[];
  totalElements: number;
  number: number;
  size: number;
}

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Logs d'audit</h1>
          <p class="page-subtitle">Historique complet des actions sur la plateforme</p>
        </div>
        <div class="count-badge">
          <mat-icon>history</mat-icon>
          <span>{{ total() }} événements</span>
        </div>
      </div>

      <div class="card table-card">
        <div class="toolbar">
          <mat-form-field appearance="outline" class="search">
            <mat-label>Rechercher action, entité...</mat-label>
            <input matInput [(ngModel)]="search" (input)="applyFilter()" />
            <mat-icon matPrefix>search</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="status-filter">
            <mat-label>Statut</mat-label>
            <mat-select [(ngModel)]="statusFilter" (selectionChange)="applyFilter()">
              <mat-option value="">Tous</mat-option>
              <mat-option value="SUCCESS">Succès</mat-option>
              <mat-option value="FAILED">Échec</mat-option>
            </mat-select>
          </mat-form-field>

          <button mat-stroked-button (click)="reload()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>

          <button mat-flat-button color="primary" (click)="exportCsv()" class="export-btn">
            <mat-icon>download</mat-icon>
            Exporter CSV
          </button>
        </div>

        @if (loading()) {
          <div class="loading"><mat-spinner diameter="30"></mat-spinner></div>
        } @else {
          <table mat-table [dataSource]="dataSource" class="audit-table">
            <ng-container matColumnDef="timestamp">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let l">
                <div class="date">{{ formatDate(l.timestamp) }}</div>
                <div class="time">{{ formatTime(l.timestamp) }}</div>
              </td>
            </ng-container>

            <ng-container matColumnDef="action">
              <th mat-header-cell *matHeaderCellDef>Action</th>
              <td mat-cell *matCellDef="let l">
                <span class="action-chip">
                  <mat-icon>{{ actionIcon(l.action) }}</mat-icon>
                  {{ l.action }}
                </span>
              </td>
            </ng-container>

            <ng-container matColumnDef="entity">
              <th mat-header-cell *matHeaderCellDef>Entité</th>
              <td mat-cell *matCellDef="let l">
                <div class="entity-cell">
                  <div class="entity">{{ l.entity || '—' }}</div>
                  @if (l.entityId) {
                    <div class="entity-id">{{ l.entityId }}</div>
                  }
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="details">
              <th mat-header-cell *matHeaderCellDef>Détails</th>
              <td mat-cell *matCellDef="let l" class="details-cell">
                {{ l.details || '—' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="ip">
              <th mat-header-cell *matHeaderCellDef>IP</th>
              <td mat-cell *matCellDef="let l" class="ip">{{ l.ipAddress || '—' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Statut</th>
              <td mat-cell *matCellDef="let l">
                <span
                  class="status"
                  [class.success]="l.status === 'SUCCESS'"
                  [class.failed]="l.status !== 'SUCCESS'">
                  <mat-icon>{{ l.status === 'SUCCESS' ? 'check_circle' : 'error' }}</mat-icon>
                  {{ l.status }}
                </span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
          </table>

          <mat-paginator
            [length]="total()"
            [pageSize]="pageSize"
            [pageSizeOptions]="[20, 50, 100]"
            [pageIndex]="pageIndex"
            (page)="onPage($event)">
          </mat-paginator>
        }
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 1400px; }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }

    .count-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fef3c7;
      color: #92400e;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }

    .count-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .table-card { padding: 0; overflow: hidden; }

    .toolbar {
      display: flex;
      gap: 12px;
      padding: 18px 20px;
      border-bottom: 1px solid var(--border);
      align-items: center;
      flex-wrap: wrap;
    }

    .search { flex: 1; min-width: 250px; max-width: 400px; }
    .status-filter { width: 150px; }

    .export-btn {
      background: var(--primary) !important;
      color: white !important;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
    }

    .audit-table { width: 100%; }

    .date { font-size: 12px; font-weight: 700; color: var(--text); }
    .time { font-size: 11px; color: var(--text-muted); font-family: monospace; }

    .action-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #e0e7ff;
      color: #4338ca;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .action-chip mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .entity-cell { font-size: 12px; }
    .entity { font-weight: 700; color: var(--text); }
    .entity-id { font-size: 10px; color: var(--text-muted); font-family: monospace; }

    .details-cell {
      font-size: 12px;
      color: var(--text-secondary);
      max-width: 300px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .ip {
      font-family: monospace;
      font-size: 11px;
      color: var(--text-muted);
    }

    .status {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 6px;
    }

    .status mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .status.success {
      background: #d1fae5;
      color: #065f46;
    }

    .status.failed {
      background: #fee2e2;
      color: #991b1b;
    }
  `],
})
export class AuditComponent implements OnInit {
  private api = inject(ApiService);

  columns = ['timestamp', 'action', 'entity', 'details', 'ip', 'status'];
  dataSource = new MatTableDataSource<AuditLog>([]);
  loading = signal(true);
  total = signal(0);
  pageSize = 20;
  pageIndex = 0;
  search = '';
  statusFilter = '';
  private allRows: AuditLog[] = [];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api
      .get<Page<AuditLog>>('/admin/audit-logs', {
        page: this.pageIndex,
        size: this.pageSize,
      })
      .subscribe({
        next: (page) => {
          this.allRows = page.content;
          this.dataSource.data = this.allRows;
          this.total.set(page.totalElements);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  reload(): void {
    this.search = '';
    this.statusFilter = '';
    this.pageIndex = 0;
    this.load();
  }

  onPage(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.load();
  }

  applyFilter(): void {
    const q = this.search.toLowerCase().trim();
    const s = this.statusFilter;
    this.dataSource.data = this.allRows.filter((r) => {
      const matchS = !s || r.status === s;
      const matchQ =
        !q ||
        [r.action, r.entity, r.entityId, r.details]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
      return matchS && matchQ;
    });
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatTime(d: string): string {
    if (!d) return '';
    return new Date(d).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  exportCsv(): void {
    const rows = this.dataSource.data;
    if (!rows.length) return;

    const headers = ['Timestamp', 'Action', 'Entity', 'Entity ID', 'Details', 'IP', 'Status'];
    const escape = (v: any) => {
      if (v == null) return '';
      const s = String(v).replace(/"/g, '""');
      return /[",\n\r]/.test(s) ? `"${s}"` : s;
    };

    const lines = [headers.join(',')];
    for (const r of rows) {
      lines.push(
        [
          r.timestamp,
          r.action,
          r.entity,
          r.entityId,
          r.details,
          r.ipAddress,
          r.status,
        ].map(escape).join(',')
      );
    }

    const csv = '\ufeff' + lines.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  actionIcon(action: string): string {
    if (action?.includes('LOGIN')) return 'login';
    if (action?.includes('REGISTER')) return 'person_add';
    if (action?.includes('CREATE')) return 'add_circle';
    if (action?.includes('UPDATE')) return 'edit';
    if (action?.includes('DELETE')) return 'delete';
    if (action?.includes('CATEGORIZE')) return 'label';
    return 'event';
  }
}
