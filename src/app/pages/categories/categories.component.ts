import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../core/api.service';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { CategoryEditDialogComponent } from './category-edit-dialog.component';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isSystem: boolean;
}

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="page">
      <div class="header">
        <div>
          <h1 class="page-title">Catégories système</h1>
          <p class="page-subtitle">Gérer les catégories par défaut utilisées par l'IA</p>
        </div>
        <button mat-flat-button class="add-btn" (click)="openCreate()">
          <mat-icon>add</mat-icon>
          Nouvelle catégorie
        </button>
      </div>

      @if (loading()) {
        <div class="loading"><mat-spinner diameter="40"></mat-spinner></div>
      } @else {
        <div class="grid">
          @for (c of categories(); track c.id) {
            <div class="cat-card" (click)="openEdit(c)">
              <div class="cat-icon" [style.background]="c.color + '20'" [style.color]="c.color">
                <mat-icon>{{ c.icon }}</mat-icon>
              </div>
              <div class="cat-name">{{ c.name }}</div>
              <div class="cat-meta">
                <span class="chip">SYSTÈME</span>
              </div>
              <div class="cat-actions" (click)="$event.stopPropagation()">
                <button mat-icon-button (click)="openEdit(c)" title="Modifier">
                  <mat-icon>edit</mat-icon>
                </button>
                <button
                  mat-icon-button
                  (click)="remove(c)"
                  [disabled]="c.name.toLowerCase() === 'autre'"
                  title="Supprimer">
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </div>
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

    .add-btn {
      background: var(--primary) !important;
      color: white !important;
      height: 44px !important;
      border-radius: 11px !important;
      font-weight: 700 !important;
      padding: 0 20px !important;
    }

    .loading {
      display: flex;
      justify-content: center;
      padding: 60px 0;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 14px;
    }

    .cat-card {
      background: white;
      border-radius: 14px;
      padding: 20px 18px 16px;
      box-shadow: 0 2px 12px rgba(15, 23, 42, 0.05);
      cursor: pointer;
      transition: all 0.2s;
      border: 1px solid transparent;
      position: relative;
    }

    .cat-card:hover {
      border-color: var(--primary-light);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
    }

    .cat-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 14px;
    }

    .cat-icon mat-icon {
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    .cat-name {
      font-size: 15px;
      font-weight: 800;
      color: var(--text);
      margin-bottom: 6px;
    }

    .cat-meta {
      margin-bottom: 4px;
    }

    .chip {
      font-size: 9px;
      font-weight: 800;
      background: #e0e7ff;
      color: #4338ca;
      padding: 3px 8px;
      border-radius: 5px;
      letter-spacing: 0.3px;
    }

    .cat-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 10px;
      gap: 4px;
    }

    .cat-actions button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
  `],
})
export class CategoriesComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  loading = signal(true);
  categories = signal<Category[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.api.get<Category[]>('/admin/categories').subscribe({
      next: (list) => {
        this.categories.set(list);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    const ref = this.dialog.open(CategoryEditDialogComponent, {
      width: '520px',
      data: { mode: 'create' },
    });
    ref.afterClosed().subscribe((result) => {
      if (!result) return;
      this.api.post('/admin/categories', result).subscribe({
        next: () => {
          this.snack.open('Catégorie créée', 'OK', { duration: 2500 });
          this.load();
        },
        error: (e) =>
          this.snack.open(
            e?.error?.message || 'Erreur lors de la création',
            'OK',
            { duration: 3000 }
          ),
      });
    });
  }

  openEdit(c: Category): void {
    const ref = this.dialog.open(CategoryEditDialogComponent, {
      width: '520px',
      data: { mode: 'edit', category: c },
    });
    ref.afterClosed().subscribe((result) => {
      if (!result) return;
      this.api.put(`/admin/categories/${c.id}`, result).subscribe({
        next: () => {
          this.snack.open('Catégorie modifiée', 'OK', { duration: 2500 });
          this.load();
        },
        error: (e) =>
          this.snack.open(
            e?.error?.message || 'Erreur lors de la modification',
            'OK',
            { duration: 3000 }
          ),
      });
    });
  }

  remove(c: Category): void {
    this.dialog
      .open(ConfirmDialogComponent, {
        width: '420px',
        data: {
          message: `Supprimer la catégorie "${c.name}" ? Les transactions et budgets associés seront transférés vers "Autre".`,
          action: 'Supprimer',
        },
      })
      .afterClosed()
      .subscribe((ok) => {
        if (!ok) return;
        this.api.delete(`/admin/categories/${c.id}`).subscribe({
          next: () => {
            this.snack.open('Catégorie supprimée', 'OK', { duration: 2500 });
            this.load();
          },
          error: (e) =>
            this.snack.open(
              e?.error?.message || 'Erreur lors de la suppression',
              'OK',
              { duration: 3000 }
            ),
        });
      });
  }
}
