import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ApiService } from '../../core/api.service';

interface GlobalStats {
  totalUsers: number;
  activeUsers: number;
  totalTransactions: number;
  totalBudgets: number;
  totalNotifications: number;
  totalCorrections: number;
}

interface TopUser {
  userId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  transactionCount: number;
}

interface SystemAlert {
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  severity: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, BaseChartDirective],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Vue d'ensemble de la plateforme Smart Finance Wallet</p>
        </div>
        <div class="live-badge">
          <span class="dot"></span>
          Temps réel
        </div>
      </div>

      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (stats()) {
        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-icon indigo"><mat-icon>group</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Utilisateurs totaux</div>
              <div class="kpi-value">{{ stats()!.totalUsers }}</div>
              <div class="kpi-sub">{{ stats()!.activeUsers }} actifs</div>
            </div>
          </div>

          <div class="kpi">
            <div class="kpi-icon orange"><mat-icon>receipt_long</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Transactions</div>
              <div class="kpi-value">{{ stats()!.totalTransactions }}</div>
              <div class="kpi-sub">Toutes périodes</div>
            </div>
          </div>

          <div class="kpi">
            <div class="kpi-icon green"><mat-icon>account_balance</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Budgets créés</div>
              <div class="kpi-value">{{ stats()!.totalBudgets }}</div>
              <div class="kpi-sub">Tous utilisateurs</div>
            </div>
          </div>

          <div class="kpi">
            <div class="kpi-icon purple"><mat-icon>notifications</mat-icon></div>
            <div class="kpi-body">
              <div class="kpi-label">Notifications</div>
              <div class="kpi-value">{{ stats()!.totalNotifications }}</div>
              <div class="kpi-sub">Envoyées</div>
            </div>
          </div>
        </div>

        <div class="charts-grid">
          <div class="chart-card">
            <div class="chart-header">
              <div>
                <div class="chart-title">Répartition globale</div>
                <div class="chart-sub">Activité de la plateforme</div>
              </div>
              <mat-icon class="chart-icon">pie_chart</mat-icon>
            </div>
            <div class="chart-body">
              <canvas
                baseChart
                [data]="doughnutData"
                [options]="doughnutOptions"
                type="doughnut">
              </canvas>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-header">
              <div>
                <div class="chart-title">Indicateurs clés</div>
                <div class="chart-sub">Comparaison</div>
              </div>
              <mat-icon class="chart-icon">bar_chart</mat-icon>
            </div>
            <div class="chart-body">
              <canvas
                baseChart
                [data]="barData"
                [options]="barOptions"
                type="bar">
              </canvas>
            </div>
          </div>
        </div>

        <div class="ai-section">
          <div class="card">
            <div class="ai-header">
              <div class="ai-icon"><mat-icon>smart_toy</mat-icon></div>
              <div>
                <div class="ai-title">Performance IA</div>
                <div class="ai-sub">Taux de correction utilisateur</div>
              </div>
              <div class="ai-metric">
                <div class="ai-value">{{ correctionRate }}%</div>
                <div class="ai-label">corrections</div>
              </div>
            </div>
            <div class="progress">
              <div
                class="progress-bar"
                [style.width.%]="correctionRate">
              </div>
            </div>
            <div class="ai-footer">
              <span>{{ stats()!.totalCorrections }} corrections sur {{ stats()!.totalTransactions }} transactions</span>
              <span class="ai-status">{{ aiStatus }}</span>
            </div>
          </div>
        </div>

        <div class="bottom-grid">
          <!-- Top utilisateurs -->
          <div class="card top-users">
            <div class="block-header">
              <div>
                <div class="block-title">Top 10 utilisateurs</div>
                <div class="block-sub">Par nombre de transactions</div>
              </div>
              <mat-icon class="block-icon indigo">leaderboard</mat-icon>
            </div>
            @if (topUsers().length === 0) {
              <div class="empty-small">Aucune donnée disponible</div>
            } @else {
              <div class="users-list">
                @for (u of topUsers(); track u.userId; let i = $index) {
                  <div class="user-row">
                    <div class="rank" [class.top1]="i === 0" [class.top2]="i === 1" [class.top3]="i === 2">
                      {{ i + 1 }}
                    </div>
                    <div class="user-avatar">{{ initials(u) }}</div>
                    <div class="user-meta">
                      <div class="user-name">{{ u.firstName }} {{ u.lastName }}</div>
                      <div class="user-phone">{{ u.phoneNumber }}</div>
                    </div>
                    <div class="user-count">
                      <div class="count-value">{{ u.transactionCount }}</div>
                      <div class="count-label">tx</div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Alertes système -->
          <div class="card alerts-card">
            <div class="block-header">
              <div>
                <div class="block-title">Alertes système</div>
                <div class="block-sub">État général de la plateforme</div>
              </div>
              <mat-icon class="block-icon orange">notification_important</mat-icon>
            </div>
            @if (alerts().length === 0) {
              <div class="empty-small">Chargement...</div>
            } @else {
              <div class="alerts-list">
                @for (a of alerts(); track a.title) {
                  <div class="alert-item" [class.error]="a.type === 'error'" [class.warning]="a.type === 'warning'" [class.info]="a.type === 'info'" [class.success]="a.type === 'success'">
                    <div class="alert-icon">
                      <mat-icon>{{ alertIcon(a.type) }}</mat-icon>
                    </div>
                    <div class="alert-body">
                      <div class="alert-title">{{ a.title }}</div>
                      <div class="alert-message">{{ a.message }}</div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page { max-width: 1400px; }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 28px;
    }

    .live-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #d1fae5;
      color: #065f46;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 700;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 18px;
      margin-bottom: 24px;
    }

    .kpi {
      background: white;
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.2s;
    }

    .kpi:hover { transform: translateY(-2px); }

    .kpi-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kpi-icon mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .kpi-icon.indigo { background: #e0e7ff; color: #4338ca; }
    .kpi-icon.orange { background: #fef3c7; color: #d97706; }
    .kpi-icon.green  { background: #d1fae5; color: #059669; }
    .kpi-icon.purple { background: #ede9fe; color: #7c3aed; }

    .kpi-body { flex: 1; }
    .kpi-label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; font-weight: 700; letter-spacing: 0.3px; }
    .kpi-value { font-size: 28px; font-weight: 800; color: var(--text); line-height: 1.1; margin-top: 2px; }
    .kpi-sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

    .charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-bottom: 24px;
    }

    @media (max-width: 1100px) {
      .charts-grid { grid-template-columns: 1fr; }
    }

    .chart-card {
      background: white;
      border-radius: 16px;
      padding: 22px;
      box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .chart-title { font-size: 15px; font-weight: 800; }
    .chart-sub { font-size: 11px; color: var(--text-muted); }

    .chart-icon {
      color: var(--primary);
      background: #e0e7ff;
      width: 36px;
      height: 36px;
      padding: 6px;
      border-radius: 10px;
      font-size: 24px;
    }

    .chart-body {
      height: 260px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ai-section { margin-bottom: 24px; }

    .ai-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
    }

    .ai-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .ai-title { font-size: 15px; font-weight: 800; }
    .ai-sub { font-size: 11px; color: var(--text-muted); }

    .ai-metric { margin-left: auto; text-align: right; }
    .ai-value { font-size: 28px; font-weight: 800; color: var(--primary); line-height: 1; }
    .ai-label { font-size: 10px; color: var(--text-muted); text-transform: uppercase; }

    .progress {
      width: 100%;
      height: 8px;
      background: #f1f5f9;
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 12px;
    }

    .progress-bar {
      height: 100%;
      background: linear-gradient(90deg, #4338ca, #f59e0b);
      border-radius: 999px;
      transition: width 0.5s;
    }

    .ai-footer {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--text-secondary);
    }

    .ai-status {
      color: var(--success);
      font-weight: 700;
    }

    /* === Bottom grid === */
    .bottom-grid {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 18px;
    }

    @media (max-width: 1100px) {
      .bottom-grid { grid-template-columns: 1fr; }
    }

    .block-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 18px;
    }

    .block-title { font-size: 15px; font-weight: 800; }
    .block-sub { font-size: 11px; color: var(--text-muted); }

    .block-icon {
      width: 36px;
      height: 36px;
      padding: 6px;
      border-radius: 10px;
      font-size: 24px;
    }

    .block-icon.indigo { background: #e0e7ff; color: #4338ca; }
    .block-icon.orange { background: #fef3c7; color: #d97706; }

    .empty-small {
      text-align: center;
      padding: 30px 0;
      color: var(--text-muted);
      font-size: 12px;
    }

    /* Top users list */
    .users-list { display: flex; flex-direction: column; gap: 8px; }

    .user-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      transition: background 0.15s;
    }

    .user-row:hover { background: #f8fafc; }

    .rank {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 800;
      color: var(--text-secondary);
      background: #f1f5f9;
      flex-shrink: 0;
    }

    .rank.top1 { background: #fef3c7; color: #92400e; }
    .rank.top2 { background: #e5e7eb; color: #374151; }
    .rank.top3 { background: #fde68a; color: #78350f; }

    .user-avatar {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 11px;
      flex-shrink: 0;
    }

    .user-meta { flex: 1; min-width: 0; }

    .user-name {
      font-size: 12px;
      font-weight: 700;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .user-phone {
      font-size: 10px;
      color: var(--text-muted);
      font-family: monospace;
    }

    .user-count { text-align: right; }

    .count-value {
      font-size: 16px;
      font-weight: 800;
      color: var(--primary);
      line-height: 1;
    }

    .count-label {
      font-size: 9px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }

    /* Alerts */
    .alerts-list { display: flex; flex-direction: column; gap: 10px; }

    .alert-item {
      display: flex;
      gap: 12px;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid transparent;
    }

    .alert-item.error {
      background: #fef2f2;
      border-color: #fecaca;
    }

    .alert-item.warning {
      background: #fef3c7;
      border-color: #fde68a;
    }

    .alert-item.info {
      background: #eff6ff;
      border-color: #bfdbfe;
    }

    .alert-item.success {
      background: #d1fae5;
      border-color: #a7f3d0;
    }

    .alert-icon {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .alert-item.error .alert-icon { background: #fee2e2; color: #dc2626; }
    .alert-item.warning .alert-icon { background: #fde68a; color: #b45309; }
    .alert-item.info .alert-icon { background: #dbeafe; color: #2563eb; }
    .alert-item.success .alert-icon { background: #a7f3d0; color: #065f46; }

    .alert-icon mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .alert-title {
      font-size: 12px;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 2px;
    }

    .alert-message {
      font-size: 11px;
      color: var(--text-secondary);
      line-height: 1.4;
    }
  `],
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);

  loading = signal(true);
  stats = signal<GlobalStats | null>(null);
  topUsers = signal<TopUser[]>([]);
  alerts = signal<SystemAlert[]>([]);

  doughnutData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [],
  };

  doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { family: 'Inter', size: 12 },
          padding: 16,
          usePointStyle: true,
        },
      },
    },
  };

  barData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [],
  };

  barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { font: { family: 'Inter' } },
        grid: { color: '#f1f5f9' },
      },
      x: {
        ticks: { font: { family: 'Inter' } },
        grid: { display: false },
      },
    },
  };

  get correctionRate(): number {
    const s = this.stats();
    if (!s || !s.totalTransactions) return 0;
    return Math.round((s.totalCorrections / s.totalTransactions) * 100);
  }

  get aiStatus(): string {
    const r = this.correctionRate;
    if (r < 5) return 'Excellent';
    if (r < 15) return 'Bon';
    if (r < 30) return 'Moyen';
    return 'À améliorer';
  }

  ngOnInit(): void {
    this.loadStats();
    this.loadTopUsers();
    this.loadAlerts();
  }

  private loadStats(): void {
    this.api.get<GlobalStats>('/admin/statistics').subscribe({
      next: (data) => {
        this.stats.set(data);
        this.buildCharts(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private loadTopUsers(): void {
    this.api.get<TopUser[]>('/admin/top-users', { limit: 10 }).subscribe({
      next: (list) => this.topUsers.set(list),
      error: () => {},
    });
  }

  private loadAlerts(): void {
    this.api.get<SystemAlert[]>('/admin/alerts').subscribe({
      next: (list) => this.alerts.set(list),
      error: () => {},
    });
  }

  initials(u: TopUser): string {
    return ((u.firstName?.charAt(0) || '') + (u.lastName?.charAt(0) || '')).toUpperCase() || '?';
  }

  alertIcon(type: string): string {
    switch (type) {
      case 'error': return 'error';
      case 'warning': return 'warning_amber';
      case 'success': return 'check_circle';
      case 'info':
      default: return 'info';
    }
  }

  private buildCharts(s: GlobalStats): void {
    this.doughnutData = {
      labels: ['Utilisateurs actifs', 'Utilisateurs inactifs'],
      datasets: [
        {
          data: [s.activeUsers, Math.max(0, s.totalUsers - s.activeUsers)],
          backgroundColor: ['#312e81', '#e2e8f0'],
          borderWidth: 0,
        },
      ],
    };

    this.barData = {
      labels: ['Users', 'Tx', 'Budgets', 'Notifs', 'Corrections'],
      datasets: [
        {
          data: [
            s.totalUsers,
            s.totalTransactions,
            s.totalBudgets,
            s.totalNotifications,
            s.totalCorrections,
          ],
          backgroundColor: [
            '#4338ca',
            '#f59e0b',
            '#059669',
            '#7c3aed',
            '#ef4444',
          ],
          borderRadius: 8,
        },
      ],
    };
  }
}
