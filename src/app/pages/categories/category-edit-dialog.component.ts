import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

interface Data {
  mode: 'create' | 'edit';
  category?: { name: string; icon: string; color: string };
}

@Component({
  selector: 'app-category-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <div class="dialog">
      <h2 mat-dialog-title>
        {{ data.mode === 'create' ? 'Nouvelle catégorie système' : 'Modifier la catégorie' }}
      </h2>

      <mat-dialog-content>
        <div class="preview">
          <div class="cat-icon" [style.background]="color + '20'" [style.color]="color">
            <mat-icon>{{ icon || 'category' }}</mat-icon>
          </div>
          <div class="cat-name">{{ name || 'Nom de la catégorie' }}</div>
        </div>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Nom</mat-label>
          <input matInput [(ngModel)]="name" required maxlength="50" />
        </mat-form-field>

        <label class="label-small">Icône</label>
        <div class="icon-grid">
          @for (ic of icons; track ic) {
            <button
              type="button"
              class="icon-btn"
              [class.selected]="icon === ic"
              (click)="icon = ic">
              <mat-icon>{{ ic }}</mat-icon>
            </button>
          }
        </div>

        <label class="label-small">Couleur</label>
        <div class="color-grid">
          @for (c of colors; track c) {
            <button
              type="button"
              class="color-btn"
              [class.selected]="color === c"
              [style.background]="c"
              (click)="color = c">
            </button>
          }
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Annuler</button>
        <button
          mat-flat-button
          color="primary"
          [disabled]="!name.trim()"
          (click)="save()">
          {{ data.mode === 'create' ? 'Créer' : 'Enregistrer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog { padding: 4px; }

    h2 {
      font-size: 18px !important;
      font-weight: 800 !important;
      margin: 0 0 12px 0 !important;
    }

    .full { width: 100%; }

    .preview {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 12px;
      margin-bottom: 16px;
    }

    .cat-icon {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cat-icon mat-icon { font-size: 26px; width: 26px; height: 26px; }

    .cat-name { font-size: 16px; font-weight: 800; color: var(--text); }

    .label-small {
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.3px;
      margin: 12px 0 8px;
    }

    .icon-grid {
      display: grid;
      grid-template-columns: repeat(9, 1fr);
      gap: 6px;
    }

    .icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 9px;
      border: 2px solid transparent;
      background: #f1f5f9;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s;
      color: var(--text-secondary);
    }

    .icon-btn mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .icon-btn:hover { background: #e2e8f0; }

    .icon-btn.selected {
      background: #e0e7ff;
      border-color: #4338ca;
      color: #4338ca;
    }

    .color-grid {
      display: grid;
      grid-template-columns: repeat(10, 1fr);
      gap: 8px;
    }

    .color-btn {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      border: 3px solid transparent;
      cursor: pointer;
      transition: transform 0.15s;
    }

    .color-btn:hover { transform: scale(1.1); }

    .color-btn.selected {
      border-color: #0f172a;
      transform: scale(1.15);
    }
  `],
})
export class CategoryEditDialogComponent {
  name = '';
  icon = 'category';
  color = '#4338CA';

  icons = [
    'restaurant', 'directions_car', 'movie', 'local_hospital', 'checkroom',
    'receipt_long', 'school', 'home', 'flight', 'attach_money',
    'category', 'shopping_cart', 'local_cafe', 'sports_esports', 'fitness_center',
    'pets', 'cake', 'card_giftcard', 'flash_on', 'water_drop',
    'wifi', 'phone_android', 'tv', 'laptop', 'book',
    'music_note', 'beach_access', 'coffee', 'local_gas_station', 'build',
    'savings', 'credit_card', 'account_balance', 'payments', 'trending_up',
    'child_care',
  ];

  colors = [
    '#4338CA', '#312E81', '#6366F1', '#8B5CF6', '#EC4899',
    '#EF4444', '#F59E0B', '#F97316', '#EAB308', '#84CC16',
    '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6',
    '#64748B', '#475569', '#1E293B', '#6B7280', '#78716C',
  ];

  constructor(
    public dialogRef: MatDialogRef<CategoryEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Data
  ) {
    if (data.mode === 'edit' && data.category) {
      this.name = data.category.name;
      this.icon = data.category.icon || 'category';
      this.color = data.category.color || '#4338CA';
    }
  }

  save(): void {
    this.dialogRef.close({
      name: this.name.trim(),
      icon: this.icon,
      color: this.color,
    });
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
