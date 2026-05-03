import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ApiService } from '../../core/api.service';

interface ConfusionMatrix {
  labels: string[];
  matrix: number[][];
  totalCorrections: number;
}

interface MatrixRow {
  idx: number;
  label: string;
  cells: { idx: number; value: number; diag: boolean }[];
}

interface HistoryEntry {
  version: string;
  trainedAt: string;
  totalSamples: number;
  correctionsAdded: number;
  accuracy: number;
  f1Macro: number;
}

interface AiMetrics {
  totalTransactions: number;
  totalCorrections: number;
  correctionRate: string;
  modelVersion: string;
  modelLoaded: boolean;
  pendingTraining: number;
  trainedAt?: string;
  totalSamples?: number;
  accuracy?: number;
  f1Macro?: number;
  correctionsIntegrated?: number;
}

@Component({
  selector: 'app-ai',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatProgressSpinnerModule, MatButtonModule, MatSnackBarModule, BaseChartDirective],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Monitoring IA</h1>
          <p class="page-subtitle">Supervision du modèle de catégorisation automatique</p>
        </div>
        <div class="header-actions">
          <div class="model-badge">
            <mat-icon>smart_toy</mat-icon>
            <span>Modèle {{ metrics()?.modelVersion || '—' }}</span>
          </div>
          <button
            mat-flat-button
            color="primary"
            (click)="retrain()"
            [disabled]="retraining()"
            class="retrain-btn">
            @if (retraining()) {
              <mat-spinner diameter="18"></mat-spinner>
              <span>Entraînement...</span>
            } @else {
              <mat-icon>psychology</mat-icon>
              <span>Réentraîner</span>
            }
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else if (metrics()) {
        <div class="kpi-grid">
          <div class="kpi">
            <div class="icon indigo"><mat-icon>auto_awesome</mat-icon></div>
            <div>
              <div class="label">Transactions catégorisées</div>
              <div class="value">{{ metrics()!.totalTransactions }}</div>
              <div class="sub">Par TF-IDF + Naive Bayes</div>
            </div>
          </div>

          <div class="kpi">
            <div class="icon orange"><mat-icon>edit</mat-icon></div>
            <div>
              <div class="label">Corrections manuelles</div>
              <div class="value">{{ metrics()!.totalCorrections }}</div>
              <div class="sub">Par les utilisateurs</div>
            </div>
          </div>

          <div class="kpi">
            <div class="icon green"><mat-icon>trending_up</mat-icon></div>
            <div>
              <div class="label">Taux de correction</div>
              <div class="value">{{ metrics()!.correctionRate }}</div>
              <div class="sub">Plus c'est bas, mieux c'est</div>
            </div>
          </div>

          <div class="kpi">
            <div class="icon purple"><mat-icon>model_training</mat-icon></div>
            <div>
              <div class="label">En attente d'entraînement</div>
              <div class="value">{{ metrics()!.pendingTraining }}</div>
              <div class="sub">Corrections non intégrées</div>
            </div>
          </div>
        </div>

        <div class="card info-card">
          <div class="info-header">
            <div class="info-icon"><mat-icon>info</mat-icon></div>
            <div>
              <div class="info-title">Comment fonctionne l'IA</div>
              <div class="info-sub">Pipeline de catégorisation automatique des transactions</div>
            </div>
          </div>
          <div class="pipeline">
            <div class="step">
              <div class="step-num">1</div>
              <div>
                <div class="step-title">Description de la transaction</div>
                <div class="step-desc">Reçue depuis le mobile (ex: "Carrefour Tunis")</div>
              </div>
            </div>
            <mat-icon class="arrow">arrow_forward</mat-icon>
            <div class="step">
              <div class="step-num">2</div>
              <div>
                <div class="step-title">Vectorisation TF-IDF</div>
                <div class="step-desc">Transformation du texte en vecteur numérique</div>
              </div>
            </div>
            <mat-icon class="arrow">arrow_forward</mat-icon>
            <div class="step">
              <div class="step-num">3</div>
              <div>
                <div class="step-title">Classification Naive Bayes</div>
                <div class="step-desc">Prédiction de la catégorie + confiance</div>
              </div>
            </div>
            <mat-icon class="arrow">arrow_forward</mat-icon>
            <div class="step">
              <div class="step-num">4</div>
              <div>
                <div class="step-title">Retour à l'utilisateur</div>
                <div class="step-desc">Si confiance < 70%, l'utilisateur confirme</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card health">
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon" [class.green]="metrics()!.modelLoaded" [class.red]="!metrics()!.modelLoaded">
                {{ metrics()!.modelLoaded ? 'check_circle' : 'error' }}
              </mat-icon>
              Service IA
            </div>
            <div class="health-value">{{ metrics()!.modelLoaded ? 'Opérationnel' : 'Dégradé' }}</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon indigo">memory</mat-icon>
              Version du modèle
            </div>
            <div class="health-value">{{ metrics()!.modelVersion }}</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon orange">school</mat-icon>
              Dataset d'entraînement
            </div>
            <div class="health-value">{{ metrics()!.totalSamples || '—' }} exemples</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon green">percent</mat-icon>
              Précision (accuracy)
            </div>
            <div class="health-value">{{ formatPct(metrics()!.accuracy) }}</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon orange">analytics</mat-icon>
              F1-macro
            </div>
            <div class="health-value">{{ formatPct(metrics()!.f1Macro) }}</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon indigo">autorenew</mat-icon>
              Corrections intégrées
            </div>
            <div class="health-value">{{ metrics()!.correctionsIntegrated || 0 }}</div>
          </div>
          <div class="health-row">
            <div class="health-label">
              <mat-icon class="h-icon indigo">schedule</mat-icon>
              Dernier entraînement
            </div>
            <div class="health-value">{{ formatDate(metrics()!.trainedAt) }}</div>
          </div>
        </div>

        <!-- Evolution de la precision -->
        <div class="card history-card">
          <div class="card-header">
            <div>
              <div class="card-title">Évolution de la précision</div>
              <div class="card-sub">Par version du modèle</div>
            </div>
            <mat-icon class="card-icon indigo">timeline</mat-icon>
          </div>
          @if (history().length === 0) {
            <div class="empty-small">
              Aucun historique — réentraîner le modèle pour commencer à tracker
            </div>
          } @else {
            <div class="chart-wrap">
              <canvas
                baseChart
                [data]="historyChartData"
                [options]="historyChartOptions"
                type="line">
              </canvas>
            </div>
          }
        </div>

        <!-- Matrice de confusion -->
        <div class="card matrix-card">
          <div class="card-header">
            <div>
              <div class="card-title">Matrice de confusion</div>
              <div class="card-sub">
                Corrections utilisateurs : {{ confusion()?.totalCorrections || 0 }}
                — lignes = prédiction IA, colonnes = catégorie corrigée
              </div>
            </div>
            <mat-icon class="card-icon orange">grid_on</mat-icon>
          </div>
          @if (matrixRows().length === 0) {
            <div class="empty-small">
              Aucune correction utilisateur — la matrice sera générée automatiquement
            </div>
          } @else {
            <div class="matrix-wrap">
              <table class="matrix">
                <thead>
                  <tr>
                    <th class="corner">IA \\ Corrigé</th>
                    @for (lbl of confusion()!.labels; track lbl) {
                      <th>{{ lbl }}</th>
                    }
                  </tr>
                </thead>
                <tbody>
                  @for (row of matrixRows(); track row.idx) {
                    <tr>
                      <th>{{ row.label }}</th>
                      @for (cell of row.cells; track cell.idx) {
                        <td
                          [class.diag]="cell.diag && cell.value > 0"
                          [class.off]="!cell.diag && cell.value > 0"
                          [style.background-color]="cellColor(cell.value, cell.diag)">
                          {{ cell.value || '' }}
                        </td>
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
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
      margin-bottom: 24px;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .retrain-btn {
      background: var(--accent) !important;
      color: white !important;
      height: 40px !important;
      border-radius: 10px !important;
      font-weight: 700 !important;
      display: flex !important;
      align-items: center;
      gap: 8px;
    }

    .retrain-btn:disabled {
      opacity: 0.7;
    }

    .h-icon.red { color: #ef4444; }

    .model-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #4338ca, #312e81);
      color: white;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 700;
    }

    .model-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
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
      gap: 14px;
      align-items: flex-start;
    }

    .icon {
      width: 46px;
      height: 46px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .icon mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .icon.indigo { background: #e0e7ff; color: #4338ca; }
    .icon.orange { background: #fef3c7; color: #d97706; }
    .icon.green { background: #d1fae5; color: #059669; }
    .icon.purple { background: #ede9fe; color: #7c3aed; }

    .label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; font-weight: 700; }
    .value { font-size: 24px; font-weight: 800; color: var(--text); line-height: 1.1; margin-top: 2px; }
    .sub { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

    .info-card { margin-bottom: 24px; }

    .info-header {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
    }

    .info-icon {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: #e0e7ff;
      color: #4338ca;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .info-title { font-size: 15px; font-weight: 800; }
    .info-sub { font-size: 12px; color: var(--text-muted); }

    .pipeline {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }

    .step {
      flex: 1;
      min-width: 180px;
      display: flex;
      gap: 10px;
      align-items: flex-start;
      background: #f8fafc;
      padding: 14px;
      border-radius: 12px;
    }

    .step-num {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      background: var(--primary);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 12px;
      flex-shrink: 0;
    }

    .step-title { font-size: 12px; font-weight: 700; color: var(--text); }
    .step-desc { font-size: 11px; color: var(--text-muted); margin-top: 2px; }

    .arrow {
      color: var(--text-muted);
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .health {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .health-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 0;
      border-bottom: 1px solid var(--border);
    }

    .health-row:last-child { border-bottom: none; }

    .health-label {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--text-secondary);
    }

    .h-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .h-icon.green { color: #10b981; }
    .h-icon.indigo { color: #4338ca; }
    .h-icon.orange { color: #f59e0b; }

    .health-value {
      font-size: 13px;
      font-weight: 700;
      color: var(--text);
    }

    .history-card, .matrix-card {
      margin-top: 24px;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 18px;
    }

    .card-title { font-size: 15px; font-weight: 800; }
    .card-sub { font-size: 11px; color: var(--text-muted); }

    .card-icon {
      width: 36px;
      height: 36px;
      padding: 6px;
      border-radius: 10px;
      font-size: 24px;
    }

    .card-icon.indigo { background: #e0e7ff; color: #4338ca; }
    .card-icon.orange { background: #fef3c7; color: #d97706; }

    .empty-small {
      text-align: center;
      padding: 30px 0;
      color: var(--text-muted);
      font-size: 12px;
      font-style: italic;
    }

    .chart-wrap {
      height: 260px;
    }

    .matrix-wrap {
      overflow-x: auto;
      padding: 4px;
    }

    .matrix {
      border-collapse: separate;
      border-spacing: 3px;
      font-size: 11px;
      width: 100%;
    }

    .matrix th {
      font-weight: 700;
      color: var(--text-secondary);
      padding: 6px 8px;
      text-align: center;
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.2px;
      white-space: nowrap;
    }

    .matrix thead th {
      background: #f1f5f9;
      border-radius: 6px;
    }

    .matrix tbody th {
      background: #f8fafc;
      text-align: right;
      border-radius: 6px;
    }

    .matrix .corner {
      background: transparent;
      color: var(--text-muted);
      font-style: italic;
    }

    .matrix td {
      padding: 10px 12px;
      text-align: center;
      border-radius: 6px;
      font-weight: 700;
      color: var(--text-muted);
      min-width: 34px;
    }

    .matrix td.diag {
      color: #065f46;
      font-weight: 800;
    }

    .matrix td.off {
      color: #991b1b;
      font-weight: 800;
    }
  `],
})
export class AiComponent implements OnInit {
  private api = inject(ApiService);
  private snack = inject(MatSnackBar);

  loading = signal(true);
  retraining = signal(false);
  metrics = signal<AiMetrics | null>(null);
  confusion = signal<ConfusionMatrix | null>(null);
  history = signal<HistoryEntry[]>([]);

  matrixRows = computed<MatrixRow[]>(() => {
    const c = this.confusion();
    if (!c || !c.labels.length) return [];
    return c.matrix.map((row, i) => ({
      idx: i,
      label: c.labels[i],
      cells: row.map((value, j) => ({ idx: j, value, diag: i === j })),
    }));
  });

  historyChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [],
  };

  historyChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { family: 'Inter', size: 11 }, usePointStyle: true, padding: 14 },
      },
    },
    scales: {
      y: {
        min: 0,
        max: 1,
        ticks: {
          font: { family: 'Inter' },
          callback: (v) => `${(Number(v) * 100).toFixed(0)}%`,
        },
        grid: { color: '#f1f5f9' },
      },
      x: { ticks: { font: { family: 'Inter' } }, grid: { display: false } },
    },
  };

  ngOnInit(): void {
    this.load();
    this.loadConfusion();
    this.loadHistory();
  }

  private load(): void {
    this.loading.set(true);
    this.api.get<AiMetrics>('/admin/ai/metrics').subscribe({
      next: (m) => {
        this.metrics.set(m);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  private loadConfusion(): void {
    this.api.get<ConfusionMatrix>('/admin/ai/confusion-matrix').subscribe({
      next: (m) => this.confusion.set(m),
      error: () => {},
    });
  }

  private loadHistory(): void {
    this.api.get<{ history: HistoryEntry[] }>('/admin/ai/history').subscribe({
      next: (res) => {
        const list = res?.history || [];
        this.history.set(list);
        this.buildHistoryChart(list);
      },
      error: () => {},
    });
  }

  private buildHistoryChart(list: HistoryEntry[]): void {
    this.historyChartData = {
      labels: list.map((h) => h.version),
      datasets: [
        {
          label: 'Accuracy',
          data: list.map((h) => h.accuracy),
          borderColor: '#4338ca',
          backgroundColor: 'rgba(67, 56, 202, 0.12)',
          tension: 0.35,
          fill: true,
          pointRadius: 5,
          pointBackgroundColor: '#4338ca',
          pointBorderColor: 'white',
          pointBorderWidth: 2,
        },
        {
          label: 'F1-macro',
          data: list.map((h) => h.f1Macro),
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.08)',
          tension: 0.35,
          fill: false,
          pointRadius: 5,
          pointBackgroundColor: '#f59e0b',
          pointBorderColor: 'white',
          pointBorderWidth: 2,
        },
      ],
    };
  }

  cellColor(value: number, isDiagonal: boolean): string {
    if (value === 0) return 'transparent';
    const intensity = Math.min(1, value / 5);
    if (isDiagonal) {
      return `rgba(16, 185, 129, ${0.1 + intensity * 0.4})`;
    }
    return `rgba(239, 68, 68, ${0.1 + intensity * 0.4})`;
  }

  retrain(): void {
    this.retraining.set(true);
    this.api.post<any>('/admin/ai/retrain').subscribe({
      next: (res) => {
        this.retraining.set(false);
        if (res?.status === 'success') {
          this.snack.open(
            res.message || 'Modèle réentraîné',
            'OK',
            { duration: 4000 }
          );
          this.load();
          this.loadConfusion();
          this.loadHistory();
        } else {
          this.snack.open(
            res?.message || "Échec du réentraînement",
            'OK',
            { duration: 4000 }
          );
        }
      },
      error: () => {
        this.retraining.set(false);
        this.snack.open("Erreur lors du réentraînement", 'OK', { duration: 3000 });
      },
    });
  }

  formatPct(v: number | undefined): string {
    if (v == null) return '—';
    return (v * 100).toFixed(1) + ' %';
  }

  formatDate(d: string | undefined): string {
    if (!d) return '—';
    return new Date(d).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
