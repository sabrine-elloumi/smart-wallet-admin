import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';

interface UserStats {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    phoneNumber: string;
    email: string;
    role: string;
    active: boolean;
    preferredCurrency: string;
    createdAt: string;
  };
  transactionCount: number;
  totalExpense: number;
  totalIncome: number;
  balance: number;
  anomalyCount: number;
  budgetCount: number;
  notificationCount: number;
}

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="dialog">
      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (stats()) {
        <div class="header">
          <div class="avatar">{{ initials }}</div>
          <div class="title-wrap">
            <div class="name">{{ stats()!.user.firstName }} {{ stats()!.user.lastName }}</div>
            <div class="phone">{{ stats()!.user.phoneNumber }}</div>
            <div class="meta-row">
              <span class="chip" [class.admin]="stats()!.user.role === 'ADMIN'">
                {{ stats()!.user.role }}
              </span>
              <span
                class="chip status"
                [class.active]="stats()!.user.active"
                [class.blocked]="!stats()!.user.active">
                <span class="dot"></span>
                {{ stats()!.user.active ? 'Actif' : 'Bloqué' }}
              </span>
            </div>
          </div>
          <button mat-icon-button (click)="close()" class="close-btn">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <div class="info-grid">
          <div class="info">
            <mat-icon>mail_outline</mat-icon>
            <div>
              <div class="info-label">Email</div>
              <div class="info-value">{{ stats()!.user.email || '—' }}</div>
            </div>
          </div>
          <div class="info">
            <mat-icon>event</mat-icon>
            <div>
              <div class="info-label">Inscrit le</div>
              <div class="info-value">{{ formatDate(stats()!.user.createdAt) }}</div>
            </div>
          </div>
          <div class="info">
            <mat-icon>payments</mat-icon>
            <div>
              <div class="info-label">Devise</div>
              <div class="info-value">{{ stats()!.user.preferredCurrency || 'TND' }}</div>
            </div>
          </div>
        </div>

        <div class="section-title">Activité</div>

        <div class="kpi-grid">
          <div class="kpi income">
            <div class="kpi-icon"><mat-icon>trending_up</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Total revenus</div>
              <div class="kpi-value">{{ format(stats()!.totalIncome) }}</div>
            </div>
          </div>
          <div class="kpi expense">
            <div class="kpi-icon"><mat-icon>trending_down</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Total dépenses</div>
              <div class="kpi-value">{{ format(stats()!.totalExpense) }}</div>
            </div>
          </div>
          <div class="kpi balance" [class.negative]="stats()!.balance < 0">
            <div class="kpi-icon"><mat-icon>account_balance_wallet</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Solde net</div>
              <div class="kpi-value">{{ format(stats()!.balance) }}</div>
            </div>
          </div>
        </div>

        <div class="mini-grid">
          <div class="mini">
            <mat-icon>receipt_long</mat-icon>
            <div>
              <div class="mini-value">{{ stats()!.transactionCount }}</div>
              <div class="mini-label">Transactions</div>
            </div>
          </div>
          <div class="mini">
            <mat-icon>savings</mat-icon>
            <div>
              <div class="mini-value">{{ stats()!.budgetCount }}</div>
              <div class="mini-label">Budgets</div>
            </div>
          </div>
          <div class="mini">
            <mat-icon>notifications</mat-icon>
            <div>
              <div class="mini-value">{{ stats()!.notificationCount }}</div>
              <div class="mini-label">Notifications</div>
            </div>
          </div>
          <div class="mini warning">
            <mat-icon>warning_amber</mat-icon>
            <div>
              <div class="mini-value">{{ stats()!.anomalyCount }}</div>
              <div class="mini-label">Anomalies</div>
            </div>
          </div>
        </div>

        <div class="footer">
          <button mat-stroked-button (click)="close()">Fermer</button>
        </div>
      } @else {
        <div class="error">
          <mat-icon>error_outline</mat-icon>
          <p>Impossible de charger les données de l'utilisateur</p>
          <button mat-stroked-button (click)="close()">Fermer</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .dialog {
      padding: 8px;
      min-width: 520px;
      max-width: 640px;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
    }

    .header {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 20px;
      position: relative;
    }

    .avatar {
      width: 64px;
      height: 64px;
      border-radius: 16px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 22px;
      flex-shrink: 0;
      box-shadow: 0 8px 20px -8px rgba(49, 46, 129, 0.4);
    }

    .title-wrap { flex: 1; }

    .name {
      font-size: 20px;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.3px;
    }

    .phone {
      font-size: 13px;
      color: var(--text-muted);
      font-family: 'SF Mono', Monaco, monospace;
      margin-top: 2px;
    }

    .meta-row {
      display: flex;
      gap: 8px;
      margin-top: 10px;
    }

    .chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 10px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 20px;
      background: #f1f5f9;
      color: var(--text-secondary);
      text-transform: uppercase;
    }

    .chip.admin {
      background: #fef3c7;
      color: #d97706;
    }

    .chip.status.active {
      background: #d1fae5;
      color: #065f46;
    }

    .chip.status.blocked {
      background: #fee2e2;
      color: #991b1b;
    }

    .chip .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    .close-btn {
      position: absolute;
      top: -4px;
      right: -4px;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }

    .info {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      background: #f8fafc;
      border-radius: 10px;
    }

    .info mat-icon {
      color: var(--primary);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .info-label {
      font-size: 10px;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.3px;
    }

    .info-value {
      font-size: 12px;
      font-weight: 700;
      color: var(--text);
      margin-top: 2px;
    }

    .section-title {
      font-size: 11px;
      font-weight: 800;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 16px;
    }

    .kpi {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid var(--border);
    }

    .kpi-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kpi.income .kpi-icon { background: #d1fae5; color: #059669; }
    .kpi.expense .kpi-icon { background: #fee2e2; color: #dc2626; }
    .kpi.balance .kpi-icon { background: #e0e7ff; color: #4338ca; }
    .kpi.balance.negative .kpi-icon { background: #fef3c7; color: #d97706; }

    .kpi-label {
      font-size: 10px;
      color: var(--text-muted);
      text-transform: uppercase;
      font-weight: 700;
      letter-spacing: 0.3px;
    }

    .kpi-value {
      font-size: 16px;
      font-weight: 800;
      color: var(--text);
      margin-top: 2px;
    }

    .kpi.balance.negative .kpi-value { color: #d97706; }

    .mini-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 20px;
    }

    .mini {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      background: white;
      border: 1px solid var(--border);
      border-radius: 10px;
    }

    .mini mat-icon {
      color: var(--primary);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .mini.warning mat-icon { color: #f59e0b; }

    .mini-value {
      font-size: 18px;
      font-weight: 800;
      color: var(--text);
      line-height: 1;
    }

    .mini-label {
      font-size: 10px;
      color: var(--text-muted);
      margin-top: 2px;
    }

    .footer {
      display: flex;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid var(--border);
    }

    .error {
      text-align: center;
      padding: 40px 20px;
    }

    .error mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--error);
    }

    .error p {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 16px 0 20px;
    }
  `],
})
export class UserDetailComponent implements OnInit {
  private api = inject(ApiService);

  loading = signal(true);
  stats = signal<UserStats | null>(null);

  constructor(
    public dialogRef: MatDialogRef<UserDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { userId: string }
  ) {}

  ngOnInit(): void {
    this.api.get<UserStats>(`/admin/users/${this.data.userId}/stats`).subscribe({
      next: (s) => {
        this.stats.set(s);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  close(): void {
    this.dialogRef.close();
  }

  get initials(): string {
    const u = this.stats()?.user;
    if (!u) return '?';
    return ((u.firstName?.charAt(0) || '') + (u.lastName?.charAt(0) || '')).toUpperCase() || '?';
  }

  format(value: number | string): string {
    const n = typeof value === 'number' ? value : parseFloat(value || '0');
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'TND',
      minimumFractionDigits: 2,
    }).format(n);
  }

  formatDate(d: string): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }
}
