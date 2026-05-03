import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface Data {
  message: string;
  action: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog">
      <div class="icon-wrap">
        <mat-icon>warning</mat-icon>
      </div>
      <h2 mat-dialog-title>Confirmation</h2>
      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button [mat-dialog-close]="false">Annuler</button>
        <button mat-flat-button color="warn" [mat-dialog-close]="true">
          {{ data.action }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .dialog {
      padding: 8px 4px;
    }

    .icon-wrap {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #fef3c7;
      color: #d97706;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 16px;
    }

    .icon-wrap mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    h2 {
      margin: 0 0 8px 0 !important;
      font-size: 18px !important;
      font-weight: 800 !important;
    }

    p { font-size: 14px; color: var(--text-secondary); margin: 0 0 16px 0; }
  `],
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Data
  ) {}
}
